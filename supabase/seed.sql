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

-- Published curriculum is versioned in migrations so local and hosted
-- environments receive the exact same learning path.
