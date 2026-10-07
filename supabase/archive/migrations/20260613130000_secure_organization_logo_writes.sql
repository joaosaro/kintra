-- Make logo metadata writes independent from column-level grants.
-- This keeps logo saves working even if an environment missed the earlier
-- organizations logo grant migration.

create or replace function public.set_organization_logo(
  org_id uuid,
  _logo_object_path text,
  _logo_original_name text,
  _logo_mime_type text,
  _logo_byte_size bigint
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.organizations
    where organizations.id = org_id
      and (
        (
          organizations.status = 'draft'
          and organizations.submitter_id = (select auth.uid())
        )
        or (
          organizations.status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  ) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.organizations
  set
    logo_object_path = _logo_object_path,
    logo_original_name = _logo_original_name,
    logo_mime_type = _logo_mime_type,
    logo_byte_size = _logo_byte_size
  where id = org_id;
end;
$$;

revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from public;
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from anon;
grant execute on function public.set_organization_logo(uuid, text, text, text, bigint) to authenticated;

create or replace function public.clear_organization_logo(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.organizations
    where organizations.id = org_id
      and (
        (
          organizations.status = 'draft'
          and organizations.submitter_id = (select auth.uid())
        )
        or (
          organizations.status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  ) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.organizations
  set
    logo_object_path = null,
    logo_original_name = null,
    logo_mime_type = null,
    logo_byte_size = null
  where id = org_id;
end;
$$;

revoke all on function public.clear_organization_logo(uuid) from public;
revoke all on function public.clear_organization_logo(uuid) from anon;
grant execute on function public.clear_organization_logo(uuid) to authenticated;
