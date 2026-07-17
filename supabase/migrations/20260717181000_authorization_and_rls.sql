create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

alter table public.learner_profiles enable row level security;
alter table public.learner_preferences enable row level security;
alter table public.user_roles enable row level security;
alter table public.tracks enable row level security;
alter table public.sections enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;

revoke all on table public.learner_profiles from anon, authenticated;
revoke all on table public.learner_preferences from anon, authenticated;
revoke all on table public.user_roles from anon, authenticated;
revoke all on table public.tracks from anon, authenticated;
revoke all on table public.sections from anon, authenticated;
revoke all on table public.units from anon, authenticated;
revoke all on table public.lessons from anon, authenticated;

grant select on table public.learner_profiles to authenticated;
grant update (display_name, avatar_path, age_confirmed_13_plus, onboarding_completed_at)
on table public.learner_profiles to authenticated;

grant select on table public.learner_preferences to authenticated;
grant update (
  confidence_level,
  learning_goal,
  daily_goal_minutes,
  urdu_text_size,
  motion_preference,
  roman_urdu_enabled,
  leaderboard_opt_in
)
on table public.learner_preferences to authenticated;

grant select, insert, update, delete on table public.user_roles to authenticated;

grant select on table public.tracks, public.sections, public.units, public.lessons
to anon, authenticated;
grant insert, update, delete on table public.tracks, public.sections, public.units, public.lessons
to authenticated;

create policy "Learners can read their own profile"
on public.learner_profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "Learners can update their own profile"
on public.learner_profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Admins can read learner profiles"
on public.learner_profiles
for select
to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own preferences"
on public.learner_preferences
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Learners can update their own preferences"
on public.learner_preferences
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Admins can read learner preferences"
on public.learner_preferences
for select
to authenticated
using ((select private.is_admin()));

create policy "Users can read their own roles"
on public.user_roles
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can manage application roles"
on public.user_roles
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Published tracks are readable"
on public.tracks
for select
to anon, authenticated
using (status = 'published');

create policy "Published sections are readable"
on public.sections
for select
to anon, authenticated
using (status = 'published');

create policy "Published units are readable"
on public.units
for select
to anon, authenticated
using (status = 'published');

create policy "Published lessons are readable"
on public.lessons
for select
to anon, authenticated
using (status = 'published');

create policy "Admins can manage tracks"
on public.tracks
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage sections"
on public.sections
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage units"
on public.units
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

create policy "Admins can manage lessons"
on public.lessons
for all
to authenticated
using ((select private.is_admin()))
with check ((select private.is_admin()));

alter default privileges in schema public revoke all on tables from anon, authenticated;

comment on function private.is_admin() is 'Server-enforced admin authorization used by RLS policies.';
