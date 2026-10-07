create table public.role_change_audit (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid not null references auth.users (id) on delete cascade,
  previous_role public.app_role not null,
  new_role public.app_role not null,
  changed_by_user_id uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint role_change_audit_role_change_required check (previous_role <> new_role)
);

comment on table public.role_change_audit is
  'Audit trail for admin-managed application role changes.';

create index role_change_audit_target_created_at_idx
on public.role_change_audit (target_user_id, created_at desc);

create index role_change_audit_changed_by_created_at_idx
on public.role_change_audit (changed_by_user_id, created_at desc);

create index role_change_audit_created_at_idx
on public.role_change_audit (created_at desc);

alter table public.role_change_audit enable row level security;

create policy "role_change_audit_select_admin"
on public.role_change_audit
for select
to authenticated
using ((select private.has_role('admin'::public.app_role)));

revoke all on table public.role_change_audit from anon;
revoke all on table public.role_change_audit from authenticated;
grant select on table public.role_change_audit to authenticated;

drop policy if exists "user_roles_update_admin" on public.user_roles;

create policy "user_roles_update_admin_non_admin_targets"
on public.user_roles
for update
to authenticated
using (
  (select private.has_role('admin'::public.app_role))
  and role <> 'admin'::public.app_role
)
with check (
  (select private.has_role('admin'::public.app_role))
  and role <> 'admin'::public.app_role
);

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
as $$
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
  join public.profiles
    on profiles.id = user_roles.user_id
  join auth.users
    on users.id = user_roles.user_id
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
      or profiles.display_name ilike '%' || normalized_query || '%'
      or coalesce(users.email, '') ilike '%' || normalized_query || '%'
    )
  order by
    lower(coalesce(nullif(btrim(profiles.display_name), ''), users.email, '')),
    lower(coalesce(users.email, ''))
  limit effective_limit;
end;
$$;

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
as $$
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
    coalesce(target_users.email, '') as target_email,
    audit.previous_role,
    audit.new_role,
    audit.changed_by_user_id,
    actor_profiles.display_name,
    coalesce(actor_users.email, '') as changed_by_email,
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
$$;

create or replace function private.admin_set_user_role(
  target_user_id uuid,
  next_role public.app_role
)
returns table (
  user_id uuid,
  role public.app_role,
  changed_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := (select auth.uid());
  current_role public.app_role;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if next_role = 'admin'::public.app_role then
    raise exception 'Admin role changes are not allowed';
  end if;

  select user_roles.role
  into current_role
  from public.user_roles
  where user_roles.user_id = target_user_id;

  if current_role is null then
    raise exception 'User role not found';
  end if;

  if current_role = 'admin'::public.app_role then
    raise exception 'Admin accounts cannot be edited';
  end if;

  if current_role = next_role then
    raise exception 'Role is already set';
  end if;

  update public.user_roles
  set
    role = next_role,
    updated_at = now()
  where user_roles.user_id = target_user_id
  returning user_roles.user_id, user_roles.role, user_roles.updated_at
  into user_id, role, changed_at;

  insert into public.role_change_audit (
    target_user_id,
    previous_role,
    new_role,
    changed_by_user_id
  )
  values (
    target_user_id,
    current_role,
    next_role,
    actor_id
  );

  return next;
end;
$$;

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
as $$
  select * from private.admin_list_users(search_query, role_filter, result_limit);
$$;

create or replace function public.admin_list_role_change_audit(result_limit integer default 20)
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
language sql
set search_path = ''
as $$
  select * from private.admin_list_role_change_audit(result_limit);
$$;

create or replace function public.admin_set_user_role(
  target_user_id uuid,
  next_role public.app_role
)
returns table (
  user_id uuid,
  role public.app_role,
  changed_at timestamptz
)
language sql
set search_path = ''
as $$
  select * from private.admin_set_user_role(target_user_id, next_role);
$$;

revoke all on function private.admin_list_users(text, public.app_role, integer) from public;
revoke all on function private.admin_list_role_change_audit(integer) from public;
revoke all on function private.admin_set_user_role(uuid, public.app_role) from public;
grant execute on function private.admin_list_users(text, public.app_role, integer) to authenticated;
grant execute on function private.admin_list_role_change_audit(integer) to authenticated;
grant execute on function private.admin_set_user_role(uuid, public.app_role) to authenticated;

revoke all on function public.admin_list_users(text, public.app_role, integer) from public;
revoke all on function public.admin_list_users(text, public.app_role, integer) from anon;
grant execute on function public.admin_list_users(text, public.app_role, integer) to authenticated;

revoke all on function public.admin_list_role_change_audit(integer) from public;
revoke all on function public.admin_list_role_change_audit(integer) from anon;
grant execute on function public.admin_list_role_change_audit(integer) to authenticated;

revoke all on function public.admin_set_user_role(uuid, public.app_role) from public;
revoke all on function public.admin_set_user_role(uuid, public.app_role) from anon;
grant execute on function public.admin_set_user_role(uuid, public.app_role) to authenticated;
