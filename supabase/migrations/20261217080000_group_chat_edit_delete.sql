-- PeakME: group chat stored in the database, editing and deleting a group by its organizer.
-- Additive: no existing table, column, row or policy is changed or removed.

-- Group chat ---------------------------------------------------------------
create table public.group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.hiking_groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index group_messages_group_idx on public.group_messages (group_id, created_at);
create index group_messages_user_idx on public.group_messages (user_id);

alter table public.group_messages enable row level security;
revoke all on table public.group_messages from anon, authenticated;
grant select, insert on table public.group_messages to authenticated;

-- only members of the group read and write its chat
create policy "members read chat" on public.group_messages for select to authenticated
  using (exists (select 1 from public.group_members m
                 where m.group_id = group_messages.group_id and m.user_id = (select auth.uid())));
create policy "members write chat" on public.group_messages for insert to authenticated
  with check (user_id = (select auth.uid())
              and exists (select 1 from public.group_members m
                          where m.group_id = group_messages.group_id and m.user_id = (select auth.uid())));

-- new messages arrive in the app without reloading (Realtime respects the policies above)
alter publication supabase_realtime add table public.group_messages;

-- Edit a group (organizer only) ---------------------------------------------
create or replace function public.update_group(
  p_group_id uuid,
  p_title text,
  p_description text,
  p_start_date date,
  p_meeting_point text,
  p_meeting_time time,
  p_seats_total integer,
  p_price_som integer
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_g public.hiking_groups%rowtype;
  v_members int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into v_g from public.hiking_groups where id = p_group_id for update;
  if not found then raise exception 'group_not_found'; end if;
  if v_g.organizer_id is distinct from v_uid then raise exception 'not_organizer'; end if;
  if p_start_date < public.kg_today() then raise exception 'date_in_past'; end if;

  select count(*) into v_members from public.group_members where group_id = p_group_id;
  if p_seats_total < v_g.reserved_seats + v_members then raise exception 'seats_below_members'; end if;

  update public.hiking_groups set
    title = trim(p_title),
    description = nullif(trim(p_description), ''),
    -- keep the trip length when the date moves
    end_date = case when end_date is null then null else p_start_date + (end_date - start_date) end,
    start_date = p_start_date,
    meeting_point = trim(p_meeting_point),
    meeting_time = p_meeting_time,
    seats_total = p_seats_total,
    price_som = coalesce(p_price_som, 0)
  where id = p_group_id;

  -- members' plans follow the new date (return time moves by the same number of days)
  update public.hiking_plans set
    expected_return_at = expected_return_at + (p_start_date - start_date) * interval '1 day',
    start_date = p_start_date
  where group_id = p_group_id and status in ('planned', 'active');
end $$;

-- Delete a group (organizer only): cancels members' plans, removes members and chat
create or replace function public.delete_group(p_group_id uuid)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_org uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select organizer_id into v_org from public.hiking_groups where id = p_group_id for update;
  if not found then raise exception 'group_not_found'; end if;
  if v_org is distinct from v_uid then raise exception 'not_organizer'; end if;

  update public.hiking_plans set status = 'cancelled'
   where group_id = p_group_id and status in ('planned', 'active');
  delete from public.hiking_groups where id = p_group_id; -- members and messages cascade
end $$;

revoke execute on function public.update_group(uuid, text, text, date, text, time, integer, integer) from public, anon;
revoke execute on function public.delete_group(uuid) from public, anon;
grant execute on function public.update_group(uuid, text, text, date, text, time, integer, integer) to authenticated;
grant execute on function public.delete_group(uuid) to authenticated;
