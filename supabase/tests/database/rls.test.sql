begin;

create extension if not exists pgtap with schema extensions;

select plan(10);

insert into auth.users (id, email, raw_user_meta_data)
values
  (
    '00000000-0000-4000-8000-000000000101',
    'learner-one@urdugo.test',
    '{"full_name":"Learner One"}'::jsonb
  ),
  (
    '00000000-0000-4000-8000-000000000102',
    'learner-two@urdugo.test',
    '{"full_name":"Learner Two"}'::jsonb
  );

select ok(
  exists (
    select 1 from public.learner_profiles
    where id = '00000000-0000-4000-8000-000000000101'
      and display_name = 'Learner One'
  ),
  'creating an auth user automatically creates a learner profile'
);

select ok(
  exists (
    select 1 from public.learner_preferences
    where user_id = '00000000-0000-4000-8000-000000000101'
      and daily_goal_minutes = 5
  ),
  'creating an auth user automatically creates learner preferences'
);

select is(
  (select count(*) from storage.buckets where id in ('public-media', 'private-media')),
  2::bigint,
  'the public and private media buckets exist'
);

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);

select is_empty(
  $$ select id from public.tracks where status = 'draft' $$,
  'anonymous requests cannot read draft curriculum'
);

select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('public-media', 'anonymous/test.png') $$,
  '42501',
  null,
  'anonymous requests cannot upload public media'
);

reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000101', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

select results_eq(
  $$ select id from public.learner_profiles order by id $$,
  $$ values ('00000000-0000-4000-8000-000000000101'::uuid) $$,
  'learners can read only their own profile'
);

select is_empty(
  $$
    update public.learner_preferences
    set daily_goal_minutes = 15
    where user_id = '00000000-0000-4000-8000-000000000102'
    returning user_id
  $$,
  'learners cannot update another learner preferences'
);

select throws_ok(
  $$
    insert into public.tracks (slug, title, status, sort_order)
    values ('non-admin-track', 'Non-admin Track', 'draft', 20)
  $$,
  '42501',
  null,
  'a normal learner cannot create curriculum'
);

reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

select isnt_empty(
  $$ select id from public.tracks where status = 'draft' $$,
  'an admin can read unpublished curriculum'
);

select lives_ok(
  $$
    insert into public.tracks (slug, title, status, sort_order)
    values ('admin-policy-test', 'Admin Policy Test', 'draft', 99)
  $$,
  'an admin can create curriculum through RLS'
);

select * from finish();
rollback;
