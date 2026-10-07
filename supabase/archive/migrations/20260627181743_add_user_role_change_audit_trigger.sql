create or replace function private.audit_admin_user_role_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $audit_admin_user_role_change$
declare
  actor_id uuid := (select auth.uid());
begin
  if tg_op <> 'UPDATE' or new.role = old.role then
    return new;
  end if;

  if actor_id is null then
    raise exception 'Authentication required';
  end if;

  if old.role = 'admin'::public.app_role or new.role = 'admin'::public.app_role then
    raise exception 'Admin role changes are not allowed';
  end if;

  if not (select private.has_role('admin'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  insert into public.role_change_audit (
    target_user_id,
    previous_role,
    new_role,
    changed_by_user_id
  )
  values (
    new.user_id,
    old.role,
    new.role,
    actor_id
  );

  return new;
end;
$audit_admin_user_role_change$;

revoke all on function private.audit_admin_user_role_change() from public;

drop trigger if exists user_roles_audit_admin_role_change on public.user_roles;

create trigger user_roles_audit_admin_role_change
after update of role on public.user_roles
for each row
when (old.role is distinct from new.role)
execute function private.audit_admin_user_role_change();
