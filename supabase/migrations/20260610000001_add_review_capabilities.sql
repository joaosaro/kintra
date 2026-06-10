-- Allow curators (and admins, who outrank curators) to read all organizations in any status.
-- The base policy (organizations_select_approved_or_own) was set by
-- merge_submissions_into_organizations; this migration is already applied with the correct
-- content targeting the organizations table.
select 1;

-- approve_organization: moves pending_review → approved
create or replace function public.approve_organization(org_id uuid)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.organizations;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.organizations
  set status = 'approved', updated_at = now()
  where id = org_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Organization not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.approve_organization(uuid) from public;
grant execute on function public.approve_organization(uuid) to authenticated;

-- reject_organization: moves pending_review → rejected
create or replace function public.reject_organization(org_id uuid)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.organizations;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.organizations
  set status = 'rejected', updated_at = now()
  where id = org_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Organization not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.reject_organization(uuid) from public;
grant execute on function public.reject_organization(uuid) to authenticated;
