insert into public.profiles (
  id,
  display_name,
  avatar_url,
  locale,
  created_at,
  updated_at
)
select
  users.id,
  coalesce(
    users.raw_user_meta_data ->> 'full_name',
    users.raw_user_meta_data ->> 'name',
    split_part(coalesce(users.email, ''), '@', 1)
  ),
  coalesce(
    users.raw_user_meta_data ->> 'avatar_url',
    users.raw_user_meta_data ->> 'picture'
  ),
  case
    when users.raw_user_meta_data ->> 'locale' in ('en', 'pt')
      then users.raw_user_meta_data ->> 'locale'
    else 'en'
  end,
  users.created_at,
  now()
from auth.users as users
left join public.profiles as profiles
  on profiles.id = users.id
where profiles.id is null;

insert into public.user_roles (
  user_id,
  role,
  created_at,
  updated_at
)
select
  users.id,
  case
    when lower(coalesce(users.email, '')) = 'joaovlsaro@gmail.com'
      then 'admin'::public.app_role
    else 'member'::public.app_role
  end,
  users.created_at,
  now()
from auth.users as users
left join public.user_roles as user_roles
  on user_roles.user_id = users.id
where user_roles.user_id is null;

update public.user_roles
set
  role = 'admin'::public.app_role,
  updated_at = now()
from auth.users
where
  auth.users.id = public.user_roles.user_id
  and lower(coalesce(auth.users.email, '')) = 'joaovlsaro@gmail.com';

create or replace function private.admin_list_users(
  search_query text default null,
  role_filter public.app_role default null,
  result_limit integer default 50
)
returns table (
  user_id uuid,
  display_name text,
  email text,
  role public.app_role,
  created_at timestamptz,
  last_role_changed_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $admin_list_users$
declare
  normalized_query text := nullif(btrim(search_query), '');
  effective_limit integer := least(greatest(coalesce(result_limit, 50), 1), 200);
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    user_roles.user_id,
    profiles.display_name,
    coalesce(users.email, '') as email,
    user_roles.role,
    users.created_at,
    last_change.created_at as last_role_changed_at
  from public.user_roles
  join auth.users
    on users.id = user_roles.user_id
  left join public.profiles as profiles
    on profiles.id = user_roles.user_id
  left join lateral (
    select role_change_audit.created_at
    from public.role_change_audit
    where role_change_audit.target_user_id = user_roles.user_id
    order by role_change_audit.created_at desc
    limit 1
  ) as last_change on true
  where
    (role_filter is null or user_roles.role = role_filter)
    and (
      normalized_query is null
      or coalesce(profiles.display_name, '') ilike '%' || normalized_query || '%'
      or coalesce(users.email, '') ilike '%' || normalized_query || '%'
    )
  order by
    lower(coalesce(nullif(btrim(profiles.display_name), ''), users.email, '')),
    lower(coalesce(users.email, ''))
  limit effective_limit;
end;
$admin_list_users$;

create or replace function public.admin_list_users(
  search_query text default null,
  role_filter public.app_role default null,
  result_limit integer default 50
)
returns table (
  user_id uuid,
  display_name text,
  email text,
  role public.app_role,
  created_at timestamptz,
  last_role_changed_at timestamptz
)
language sql
set search_path = ''
as $public_admin_list_users$
  select * from private.admin_list_users(search_query, role_filter, result_limit);
$public_admin_list_users$;
