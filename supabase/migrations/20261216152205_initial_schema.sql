-- PeakME: initial schema
-- Helpers -------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- Profiles ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  experience_level text not null default 'beginner'
    check (experience_level in ('beginner', 'intermediate', 'advanced', 'expert')),
  avatar_url text,
  bio text check (char_length(bio) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- create a profile automatically when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(left(trim(new.raw_user_meta_data ->> 'full_name'), 80), ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Mountains -----------------------------------------------------------
create table public.mountains (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  region text not null check (region in ('Чуйская', 'Иссык-Кульская', 'Нарынская', 'Ошская', 'Таласская', 'Джалал-Абадская', 'Баткенская')),
  area text not null,
  height_m integer not null check (height_m between 500 and 8000),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  duration_label text not null,
  duration_days integer not null check (duration_days > 0),
  elevation_gain_m integer not null check (elevation_gain_m >= 0),
  risk_level text not null check (risk_level in ('low', 'moderate', 'high', 'danger')),
  safety_warning text,
  description text not null,
  permit_required boolean not null default false,
  base_camp text,
  signal_info text,
  photo_key text not null,
  map_x numeric(5, 2),          -- position on the stylized in-app map (0–100)
  map_y numeric(5, 2),
  latitude numeric(9, 6),        -- real GPS, filled only from verified sources
  longitude numeric(9, 6),
  created_at timestamptz not null default now()
);

create table public.mountain_routes (
  id uuid primary key default gen_random_uuid(),
  mountain_id text not null references public.mountains (id) on delete cascade,
  name text not null,
  distance_km numeric(6, 1) not null check (distance_km > 0),
  duration_label text not null,
  elevation_gain_m integer not null check (elevation_gain_m >= 0),
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard', 'expert')),
  elevation_profile integer[] not null default '{}',
  sort_order integer not null default 0,
  unique (mountain_id, name)
);
create index mountain_routes_mountain_idx on public.mountain_routes (mountain_id, sort_order);

-- Groups --------------------------------------------------------------
create table public.hiking_groups (
  id uuid primary key default gen_random_uuid(),
  mountain_id text not null references public.mountains (id),
  title text not null check (char_length(title) between 3 and 80),
  description text check (char_length(description) <= 1000),
  start_date date not null,
  end_date date,
  meeting_point text not null check (char_length(meeting_point) between 2 and 120),
  meeting_time time not null,
  organizer_id uuid references public.profiles (id) on delete set null,
  organizer_name text not null,
  has_guide boolean not null default false,
  price_som integer not null default 0 check (price_som >= 0),
  seats_total integer not null check (seats_total between 2 and 50),
  -- seats taken by people who signed up outside the app (demo / offline bookings)
  reserved_seats integer not null default 0,
  external_members text[] not null default '{}',
  photo_key text not null default 'hikers',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date),
  check (reserved_seats >= 0 and reserved_seats < seats_total)
);
create index hiking_groups_mountain_idx on public.hiking_groups (mountain_id);
create index hiking_groups_organizer_idx on public.hiking_groups (organizer_id);
create index hiking_groups_start_idx on public.hiking_groups (start_date);
create trigger hiking_groups_updated_at before update on public.hiking_groups
  for each row execute function public.set_updated_at();

create table public.group_members (
  group_id uuid not null references public.hiking_groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index group_members_user_idx on public.group_members (user_id);

-- Personal hiking plans ----------------------------------------------
create table public.hiking_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  mountain_id text not null references public.mountains (id),
  route_id uuid references public.mountain_routes (id) on delete set null,
  group_id uuid references public.hiking_groups (id) on delete set null,
  start_date date not null,
  expected_return_at timestamptz,
  emergency_contact_name text check (char_length(emergency_contact_name) <= 80),
  emergency_contact_phone text check (emergency_contact_phone ~ '^\+?[0-9 ()-]{7,20}$'),
  status text not null default 'planned' check (status in ('planned', 'active', 'completed', 'cancelled')),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index hiking_plans_user_idx on public.hiking_plans (user_id, start_date);
create index hiking_plans_mountain_idx on public.hiking_plans (mountain_id);
create index hiking_plans_route_idx on public.hiking_plans (route_id);
create index hiking_plans_group_idx on public.hiking_plans (group_id);
create unique index hiking_plans_one_per_group on public.hiking_plans (user_id, group_id)
  where group_id is not null and status <> 'cancelled';
create trigger hiking_plans_updated_at before update on public.hiking_plans
  for each row execute function public.set_updated_at();

-- Emergency contacts --------------------------------------------------
create table public.emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  relation text check (char_length(relation) <= 40),
  created_at timestamptz not null default now()
);
create index emergency_contacts_user_idx on public.emergency_contacts (user_id);

-- Reviews and saved mountains ----------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  mountain_id text not null references public.mountains (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  unique (mountain_id, user_id)
);
create index reviews_user_idx on public.reviews (user_id);

create table public.saved_mountains (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  mountain_id text not null references public.mountains (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, mountain_id)
);
create index saved_mountains_mountain_idx on public.saved_mountains (mountain_id);

-- Row Level Security ---------------------------------------------------
alter table public.profiles enable row level security;
alter table public.mountains enable row level security;
alter table public.mountain_routes enable row level security;
alter table public.hiking_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.hiking_plans enable row level security;
alter table public.emergency_contacts enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_mountains enable row level security;

-- public catalog
create policy "catalog readable" on public.mountains for select to anon, authenticated using (true);
create policy "routes readable" on public.mountain_routes for select to anon, authenticated using (true);
create policy "reviews readable" on public.reviews for select to anon, authenticated using (true);

-- profiles: signed-in users see names; only the owner edits
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- groups: listing visible to signed-in users; create/join/leave go through functions
create policy "groups readable" on public.hiking_groups for select to authenticated using (true);
create policy "organizer deletes group" on public.hiking_groups for delete to authenticated
  using (organizer_id = (select auth.uid()));
create policy "members readable" on public.group_members for select to authenticated using (true);

-- private data: owner only
create policy "own plans" on public.hiking_plans for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own contacts" on public.emergency_contacts for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own saved" on public.saved_mountains for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own review insert" on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "own review update" on public.reviews for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own review delete" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()));

-- the helper functions are trigger-only
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
