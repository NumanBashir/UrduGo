create extension if not exists pgcrypto with schema extensions;

create schema if not exists private;
revoke all on schema private from public;

create type public.app_role as enum ('admin', 'editor');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.confidence_level as enum ('new', 'beginner', 'intermediate', 'advanced');
create type public.urdu_text_size as enum ('small', 'medium', 'large');
create type public.motion_preference as enum ('system', 'reduced', 'full');

create table public.learner_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Learner'
    check (char_length(trim(display_name)) between 1 and 80),
  avatar_path text
    check (avatar_path is null or char_length(avatar_path) <= 500),
  age_confirmed_13_plus boolean not null default false,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.learner_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  confidence_level public.confidence_level not null default 'new',
  learning_goal text
    check (learning_goal is null or char_length(learning_goal) <= 120),
  daily_goal_minutes smallint not null default 5
    check (daily_goal_minutes in (5, 10, 15)),
  urdu_text_size public.urdu_text_size not null default 'medium',
  motion_preference public.motion_preference not null default 'system',
  roman_urdu_enabled boolean not null default true,
  leaderboard_opt_in boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, role)
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 1 and 120),
  urdu_title text check (urdu_title is null or char_length(urdu_title) <= 160),
  description text check (description is null or char_length(description) <= 1000),
  status public.content_status not null default 'draft',
  sort_order integer not null default 0 check (sort_order >= 0),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint tracks_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 1 and 120),
  urdu_title text check (urdu_title is null or char_length(urdu_title) <= 160),
  description text check (description is null or char_length(description) <= 1000),
  status public.content_status not null default 'draft',
  sort_order integer not null default 0 check (sort_order >= 0),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (track_id, slug),
  unique (track_id, sort_order),
  constraint sections_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 1 and 120),
  urdu_title text check (urdu_title is null or char_length(urdu_title) <= 160),
  description text check (description is null or char_length(description) <= 1000),
  status public.content_status not null default 'draft',
  sort_order integer not null default 0 check (sort_order >= 0),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (section_id, slug),
  unique (section_id, sort_order),
  constraint units_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) between 1 and 120),
  urdu_title text check (urdu_title is null or char_length(urdu_title) <= 160),
  description text check (description is null or char_length(description) <= 1000),
  status public.content_status not null default 'draft',
  sort_order integer not null default 0 check (sort_order >= 0),
  estimated_minutes smallint not null default 5
    check (estimated_minutes between 1 and 60),
  xp_reward smallint not null default 10 check (xp_reward between 0 and 1000),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (unit_id, slug),
  unique (unit_id, sort_order),
  constraint lessons_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create index sections_track_id_idx on public.sections (track_id);
create index units_section_id_idx on public.units (section_id);
create index lessons_unit_id_idx on public.lessons (unit_id);
create index tracks_status_sort_order_idx on public.tracks (status, sort_order);
create index sections_status_sort_order_idx on public.sections (status, sort_order);
create index units_status_sort_order_idx on public.units (status, sort_order);
create index lessons_status_sort_order_idx on public.lessons (status, sort_order);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger learner_profiles_set_updated_at
before update on public.learner_profiles
for each row execute function private.set_updated_at();

create trigger learner_preferences_set_updated_at
before update on public.learner_preferences
for each row execute function private.set_updated_at();

create trigger tracks_set_updated_at
before update on public.tracks
for each row execute function private.set_updated_at();

create trigger sections_set_updated_at
before update on public.sections
for each row execute function private.set_updated_at();

create trigger units_set_updated_at
before update on public.units
for each row execute function private.set_updated_at();

create trigger lessons_set_updated_at
before update on public.lessons
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  initial_display_name text;
begin
  initial_display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Learner'
  );

  insert into public.learner_profiles (id, display_name)
  values (new.id, left(initial_display_name, 80));

  insert into public.learner_preferences (user_id)
  values (new.id);

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

comment on schema private is 'Unexposed functions used by authorization policies and database triggers.';
comment on table public.user_roles is 'Server-enforced application roles; never trust user-editable metadata for authorization.';
