-- Deterministic development identities. These records do not contain passwords
-- and cannot sign in; create login-capable users through Supabase Auth.
insert into auth.users (id, email, raw_user_meta_data)
values (
  '00000000-0000-4000-8000-000000000001',
  'admin@urdugo.local',
  '{"full_name":"UrduGo Admin"}'::jsonb
)
on conflict (id) do update set
  email = excluded.email,
  raw_user_meta_data = excluded.raw_user_meta_data;

insert into public.user_roles (user_id, role)
values ('00000000-0000-4000-8000-000000000001', 'admin')
on conflict (user_id, role) do nothing;

insert into public.tracks (
  id,
  slug,
  title,
  urdu_title,
  description,
  status,
  sort_order
)
values (
  '10000000-0000-4000-8000-000000000001',
  'urdu-foundations',
  'Urdu Foundations',
  'اردو کی بنیاد',
  'A tiny unpublished curriculum tree used to verify local development and administration policies.',
  'draft',
  0
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order;

insert into public.sections (
  id,
  track_id,
  slug,
  title,
  urdu_title,
  description,
  status,
  sort_order
)
values (
  '20000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  'alphabet',
  'Alphabet',
  'حروفِ تہجی',
  'The first unpublished UrduGo alphabet section.',
  'draft',
  0
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order;

insert into public.units (
  id,
  section_id,
  slug,
  title,
  urdu_title,
  description,
  status,
  sort_order
)
values (
  '30000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001',
  'first-letters',
  'First Letters',
  'پہلے حروف',
  'A small unpublished unit reserved for the first vertical slice.',
  'draft',
  0
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order;

insert into public.lessons (
  id,
  unit_id,
  slug,
  title,
  urdu_title,
  description,
  status,
  sort_order,
  estimated_minutes,
  xp_reward
)
values (
  '40000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001',
  'alif-introduction',
  'Meet Alif',
  'الف سے تعارف',
  'A placeholder lesson record with no exercises yet.',
  'draft',
  0,
  5,
  10
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order,
  estimated_minutes = excluded.estimated_minutes,
  xp_reward = excluded.xp_reward;
