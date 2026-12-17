-- PeakME: nickname, city and follows for the people search / user profile screens.
-- Additive only: no existing column, row or policy is changed or removed.

-- Profiles: nickname (unique, lowercase) and city ------------------------
alter table public.profiles
  add column nick text unique check (nick ~ '^[a-z0-9_.]{3,20}$'),
  add column city text check (char_length(city) <= 60);

-- Follows ----------------------------------------------------------------
create table public.follows (
  follower_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index follows_followee_idx on public.follows (followee_id);

alter table public.follows enable row level security;
-- Supabase grants every new table to anon/authenticated by default; keep only what is used.
revoke all on table public.follows from anon, authenticated;
grant select, insert, delete on table public.follows to authenticated;

-- signed-in users see who follows whom (needed for counts and buttons)
create policy "follows readable" on public.follows for select to authenticated using (true);
-- a user can only follow / unfollow on their own behalf
create policy "own follow insert" on public.follows for insert to authenticated
  with check (follower_id = (select auth.uid()));
create policy "own follow delete" on public.follows for delete to authenticated
  using (follower_id = (select auth.uid()));

-- Public profile stats ---------------------------------------------------
-- Hiking plans stay private (RLS: owner only). This returns only aggregate counts,
-- so another user's profile can show "peaks / hikes / followers" without exposing plans.
create or replace function public.profile_stats(p_user uuid)
returns table (hikes int, peaks int, followers int, following int)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::int from public.hiking_plans where user_id = p_user and status = 'completed'),
    (select count(distinct mountain_id)::int from public.hiking_plans where user_id = p_user and status = 'completed'),
    (select count(*)::int from public.follows where followee_id = p_user),
    (select count(*)::int from public.follows where follower_id = p_user)
$$;
revoke execute on function public.profile_stats(uuid) from public, anon;
grant execute on function public.profile_stats(uuid) to authenticated;
