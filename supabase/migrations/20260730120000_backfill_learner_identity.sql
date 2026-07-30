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
  values (new.id, left(initial_display_name, 80))
  on conflict (id) do nothing;

  insert into public.learner_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create or replace function private.backfill_learner_identity()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.learner_profiles (id, display_name)
  select
    auth_user.id,
    left(
      coalesce(
        nullif(trim(auth_user.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(auth_user.raw_user_meta_data ->> 'name'), ''),
        nullif(split_part(coalesce(auth_user.email, ''), '@', 1), ''),
        'Learner'
      ),
      80
    )
  from auth.users as auth_user
  on conflict (id) do nothing;

  insert into public.learner_preferences (user_id)
  select auth_user.id
  from auth.users as auth_user
  on conflict (user_id) do nothing;
end;
$$;

revoke all on function private.backfill_learner_identity() from public;

select private.backfill_learner_identity();

comment on function private.backfill_learner_identity() is
  'Repairs missing learner profile and preference rows for existing authentication users without changing existing learner data.';
