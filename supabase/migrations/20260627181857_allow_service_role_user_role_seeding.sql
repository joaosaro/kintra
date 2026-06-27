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
    return new;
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
