-- Views (run with the caller's permissions, so RLS still applies) -------
create view public.mountains_with_stats with (security_invoker = true) as
select m.*,
       coalesce(round(avg(r.rating)::numeric, 1), 0) as rating,
       count(r.id)::int as review_count
from public.mountains m
left join public.reviews r on r.mountain_id = m.id
group by m.id;

create view public.groups_with_seats with (security_invoker = true) as
select g.*,
       m.name as mountain_name,
       count(gm.user_id)::int as members_count,
       (g.seats_total - g.reserved_seats - count(gm.user_id))::int as seats_left,
       coalesce(bool_or(gm.user_id = (select auth.uid())), false) as is_member,
       coalesce(g.organizer_id = (select auth.uid()), false) as is_organizer
from public.hiking_groups g
join public.mountains m on m.id = g.mountain_id
left join public.group_members gm on gm.group_id = g.id
group by g.id, m.name;

-- local "today" for Kyrgyzstan
create or replace function public.kg_today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Bishkek')::date
$$;

-- Create a group: organizer becomes the first member and gets a plan ----
create or replace function public.create_group(
  p_mountain_id text,
  p_title text,
  p_start_date date,
  p_meeting_point text,
  p_meeting_time time,
  p_seats_total integer,
  p_end_date date default null,
  p_has_guide boolean default false,
  p_price_som integer default 0,
  p_description text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_name text;
  v_group uuid;
  v_route uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_start_date < public.kg_today() then raise exception 'date_in_past'; end if;
  if p_end_date is not null and p_end_date < p_start_date then raise exception 'end_before_start'; end if;

  select full_name into v_name from public.profiles where id = v_uid;
  if coalesce(trim(v_name), '') = '' then raise exception 'profile_name_required'; end if;

  insert into public.hiking_groups (mountain_id, title, description, start_date, end_date,
         meeting_point, meeting_time, organizer_id, organizer_name, has_guide, price_som, seats_total)
  values (p_mountain_id, trim(p_title), nullif(trim(p_description), ''), p_start_date, p_end_date,
         trim(p_meeting_point), p_meeting_time, v_uid, v_name, p_has_guide, coalesce(p_price_som, 0), p_seats_total)
  returning id into v_group;

  insert into public.group_members (group_id, user_id) values (v_group, v_uid);

  select id into v_route from public.mountain_routes
   where mountain_id = p_mountain_id order by sort_order limit 1;
  insert into public.hiking_plans (user_id, mountain_id, route_id, group_id, start_date)
  values (v_uid, p_mountain_id, v_route, v_group, p_start_date);

  return v_group;
end $$;

-- Join a group: locks the group row so the last seat can't be taken twice
create or replace function public.join_group(p_group_id uuid)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_g public.hiking_groups%rowtype;
  v_taken int;
  v_route uuid;
  v_plan uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;

  select * into v_g from public.hiking_groups where id = p_group_id for update;
  if not found then raise exception 'group_not_found'; end if;
  if v_g.start_date < public.kg_today() then raise exception 'group_started'; end if;
  if exists (select 1 from public.group_members where group_id = p_group_id and user_id = v_uid) then
    raise exception 'already_member';
  end if;

  select count(*) into v_taken from public.group_members where group_id = p_group_id;
  if v_g.seats_total - v_g.reserved_seats - v_taken <= 0 then raise exception 'group_full'; end if;

  insert into public.group_members (group_id, user_id) values (p_group_id, v_uid);

  select id into v_route from public.mountain_routes
   where mountain_id = v_g.mountain_id order by sort_order limit 1;
  insert into public.hiking_plans (user_id, mountain_id, route_id, group_id, start_date)
  values (v_uid, v_g.mountain_id, v_route, p_group_id, v_g.start_date)
  returning id into v_plan;

  return v_plan;
end $$;

-- Leave a group: frees the seat and cancels the linked plan ------------
create or replace function public.leave_group(p_group_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if exists (select 1 from public.hiking_groups where id = p_group_id and organizer_id = v_uid) then
    raise exception 'organizer_cannot_leave';
  end if;

  delete from public.group_members where group_id = p_group_id and user_id = v_uid;
  if not found then raise exception 'not_member'; end if;

  update public.hiking_plans set status = 'cancelled'
   where user_id = v_uid and group_id = p_group_id and status in ('planned', 'active');
end $$;

revoke execute on function public.create_group(text, text, date, text, time, integer, date, boolean, integer, text) from public, anon;
revoke execute on function public.join_group(uuid) from public, anon;
revoke execute on function public.leave_group(uuid) from public, anon;
grant execute on function public.create_group(text, text, date, text, time, integer, date, boolean, integer, text) to authenticated;
grant execute on function public.join_group(uuid) to authenticated;
grant execute on function public.leave_group(uuid) to authenticated;
