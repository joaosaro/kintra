create or replace function public.list_pending_organization_claims_for_review()
returns table (
  id uuid,
  organization_id uuid,
  organization_name text,
  organization_slug text,
  organization_email text,
  relationship text,
  role_title text,
  status public.organization_claim_status,
  verification_note text,
  review_note text,
  claimant_user_id uuid,
  claimant_name text,
  claimant_email text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (
    (select private.has_role('curator'::public.app_role))
    or (select private.has_role('admin'::public.app_role))
  ) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  select
    claims.id,
    claims.organization_id,
    claims.organization_name,
    claims.organization_slug,
    claims.organization_email,
    claims.relationship,
    claims.role_title,
    claims.status,
    claims.verification_note,
    claims.review_note,
    claims.claimant_user_id,
    coalesce(nullif(btrim(profiles.display_name), ''), nullif(btrim((users.raw_user_meta_data ->> 'full_name')), ''), nullif(btrim((users.raw_user_meta_data ->> 'name')), ''), nullif(btrim(users.email::text), '')) as claimant_name,
    nullif(btrim(users.email::text), '') as claimant_email,
    claims.created_at
  from (
    select
      sc.id,
      sc.space_id as organization_id,
      spaces.name as organization_name,
      spaces.slug as organization_slug,
      sc.organization_email,
      sc.relationship,
      sc.role_title,
      sc.status,
      sc.verification_note,
      sc.review_note,
      sc.claimant_user_id,
      sc.created_at
    from public.spaces_claims as sc
    join public.spaces
      on spaces.id = sc.space_id
    where sc.status in ('pending', 'needs_information')

    union all

    select
      ic.id,
      ic.initiative_id as organization_id,
      initiatives.name as organization_name,
      initiatives.slug as organization_slug,
      ic.organization_email,
      ic.relationship,
      ic.role_title,
      ic.status,
      ic.verification_note,
      ic.review_note,
      ic.claimant_user_id,
      ic.created_at
    from public.initiatives_claims as ic
    join public.initiatives
      on initiatives.id = ic.initiative_id
    where ic.status in ('pending', 'needs_information')
  ) as claims
  left join auth.users as users
    on users.id = claims.claimant_user_id
  left join public.profiles as profiles
    on profiles.id = claims.claimant_user_id
  order by claims.created_at asc;
end;
$$;

revoke all on function public.list_pending_organization_claims_for_review() from public;
revoke all on function public.list_pending_organization_claims_for_review() from anon;
grant execute on function public.list_pending_organization_claims_for_review() to authenticated;
