-- Ensure the initial idea author has matching profile and role rows.

with seed_user as (
  select id
  from auth.users
  where id = '00000000-0000-0000-0000-000000000101'::uuid
    or lower(coalesce(email, '')) = 'seed-community@kintrae.local'
  limit 1
),
profile_seed as (
  insert into public.profiles (id, display_name, avatar_url, locale)
  select id, 'Kintrae Community', null, 'en'
  from seed_user
  on conflict (id) do update
  set
    display_name = excluded.display_name,
    locale = excluded.locale
  returning id
)
insert into public.user_roles (user_id, role)
select id, 'member'::public.app_role
from seed_user
on conflict (user_id) do nothing;
