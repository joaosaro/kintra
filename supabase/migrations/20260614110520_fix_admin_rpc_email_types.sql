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
    coalesce(users.email, '')::text as email,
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

create or replace function private.admin_list_role_change_audit(result_limit integer default 20)
returns table (
  id uuid,
  target_user_id uuid,
  target_display_name text,
  target_email text,
  previous_role public.app_role,
  new_role public.app_role,
  changed_by_user_id uuid,
  changed_by_display_name text,
  changed_by_email text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $admin_list_role_change_audit$
declare
  effective_limit integer := least(greatest(coalesce(result_limit, 20), 1), 100);
begin
  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    audit.id,
    audit.target_user_id,
    target_profiles.display_name,
    coalesce(target_users.email, '')::text as target_email,
    audit.previous_role,
    audit.new_role,
    audit.changed_by_user_id,
    actor_profiles.display_name,
    coalesce(actor_users.email, '')::text as changed_by_email,
    audit.created_at
  from public.role_change_audit as audit
  join auth.users as target_users
    on target_users.id = audit.target_user_id
  join public.profiles as target_profiles
    on target_profiles.id = audit.target_user_id
  join auth.users as actor_users
    on actor_users.id = audit.changed_by_user_id
  join public.profiles as actor_profiles
    on actor_profiles.id = audit.changed_by_user_id
  order by audit.created_at desc
  limit effective_limit;
end;
$admin_list_role_change_audit$;
