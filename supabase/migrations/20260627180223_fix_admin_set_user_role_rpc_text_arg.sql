drop function if exists public.admin_set_user_role(uuid, public.app_role);
drop function if exists private.admin_set_user_role(uuid, public.app_role);

create or replace function private.admin_set_user_role(
  target_user_id uuid,
  next_role text
)
returns table (
  user_id uuid,
  role public.app_role,
  changed_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $admin_set_user_role$
declare
  actor_id uuid := (select auth.uid());
  current_role public.app_role;
  normalized_next_role text := lower(nullif(btrim(next_role), ''));
  validated_next_role public.app_role;
begin
  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  validated_next_role := case normalized_next_role
    when 'member' then 'member'::public.app_role
    when 'curator' then 'curator'::public.app_role
    when 'admin' then 'admin'::public.app_role
    else null
  end;

  if validated_next_role is null then
    raise exception 'Invalid role';
  end if;

  if validated_next_role = 'admin'::public.app_role then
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

  if current_role = validated_next_role then
    raise exception 'Role is already set';
  end if;

  update public.user_roles
  set
    role = validated_next_role,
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
    validated_next_role,
    actor_id
  );

  return next;
end;
$admin_set_user_role$;

create or replace function public.admin_set_user_role(
  target_user_id uuid,
  next_role text
)
returns table (
  user_id uuid,
  role public.app_role,
  changed_at timestamptz
)
language sql
set search_path = ''
as $public_admin_set_user_role$
  select * from private.admin_set_user_role(target_user_id, next_role);
$public_admin_set_user_role$;

revoke all on function private.admin_set_user_role(uuid, text) from public;
grant execute on function private.admin_set_user_role(uuid, text) to authenticated;

revoke all on function public.admin_set_user_role(uuid, text) from public;
revoke all on function public.admin_set_user_role(uuid, text) from anon;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
