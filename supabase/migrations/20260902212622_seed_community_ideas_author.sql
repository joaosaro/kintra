-- Seed a stable auth user for initial Kintrae community ideas.

insert into auth.users (
  id,
  aud,
  role,
  email,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
select
  '00000000-0000-0000-0000-000000000101'::uuid,
  'authenticated',
  'authenticated',
  'seed-community@kintrae.local',
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Kintrae Community"}'::jsonb,
  now(),
  now()
where not exists (
  select 1
  from auth.users
  where id = '00000000-0000-0000-0000-000000000101'::uuid
    or lower(coalesce(email, '')) = 'seed-community@kintrae.local'
);
