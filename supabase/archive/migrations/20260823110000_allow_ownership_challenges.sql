drop policy if exists "spaces_claims_insert_own" on public.spaces_claims;
create policy "spaces_claims_insert_own"
on public.spaces_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.spaces
    where spaces.id = spaces_claims.space_id
      and spaces.status = 'approved'
      and coalesce(spaces.owner_user_id <> (select auth.uid()), true)
  )
);

drop policy if exists "initiatives_claims_insert_own" on public.initiatives_claims;
create policy "initiatives_claims_insert_own"
on public.initiatives_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_claims.initiative_id
      and initiatives.status = 'approved'
      and coalesce(initiatives.owner_user_id <> (select auth.uid()), true)
  )
);

drop function if exists public.review_organization_claim(uuid, text, text);
create function public.review_organization_claim(
  claim_id uuid,
  decision text,
  reviewer_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  reviewed_space_claim public.spaces_claims;
  reviewed_initiative_claim public.initiatives_claims;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into reviewed_space_claim
  from public.spaces_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_space_claim.id is not null then
    if decision = 'approved' then
      update public.spaces
      set owner_user_id = reviewed_space_claim.claimant_user_id
      where id = reviewed_space_claim.space_id;
    end if;

    update public.spaces_claims
    set
      status = decision::public.organization_claim_status,
      reviewed_by_user_id = (select auth.uid()),
      reviewed_at = now(),
      review_note = reviewer_note
    where id = reviewed_space_claim.id
    returning * into reviewed_space_claim;

    return jsonb_build_object(
      'entry_type', 'space',
      'id', reviewed_space_claim.id,
      'entry_id', reviewed_space_claim.space_id,
      'status', reviewed_space_claim.status
    );
  end if;

  select *
  into reviewed_initiative_claim
  from public.initiatives_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_initiative_claim.id is null then
    raise exception 'Claim not found or already reviewed';
  end if;

  if decision = 'approved' then
    update public.initiatives
    set owner_user_id = reviewed_initiative_claim.claimant_user_id
    where id = reviewed_initiative_claim.initiative_id;
  end if;

  update public.initiatives_claims
  set
    status = decision::public.organization_claim_status,
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now(),
    review_note = reviewer_note
  where id = reviewed_initiative_claim.id
  returning * into reviewed_initiative_claim;

  return jsonb_build_object(
    'entry_type', 'initiative',
    'id', reviewed_initiative_claim.id,
    'entry_id', reviewed_initiative_claim.initiative_id,
    'status', reviewed_initiative_claim.status
  );
end;
$$;

revoke all on function public.review_organization_claim(uuid, text, text) from public;
grant execute on function public.review_organization_claim(uuid, text, text) to authenticated;
