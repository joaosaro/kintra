-- Let signed-in users challenge an organization that already has an owner.
--
-- The claim page shows "Challenge ownership" for an owned organization, and
-- the product spec lets another representative challenge existing ownership.
-- submit_organization_claim only accepted unowned organizations, so every
-- challenge was refused with "Organization cannot be claimed". The current
-- owner still cannot claim their own organization.

CREATE OR REPLACE FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if exists (
    select 1
    from public.spaces
    where id = org_id
      and status = 'approved'
      and owner_user_id is distinct from current_user_id
  ) then
    insert into public.spaces_claims (
      space_id,
      claimant_user_id,
      relationship,
      role_title,
      organization_email,
      verification_note
    )
    values (
      org_id,
      current_user_id,
      claim_relationship,
      claim_role_title,
      claim_organization_email,
      claim_verification_note
    );

    return;
  end if;

  if exists (
    select 1
    from public.initiatives
    where id = org_id
      and status = 'approved'
      and owner_user_id is distinct from current_user_id
  ) then
    insert into public.initiatives_claims (
      initiative_id,
      claimant_user_id,
      relationship,
      role_title,
      organization_email,
      verification_note
    )
    values (
      org_id,
      current_user_id,
      claim_relationship,
      claim_role_title,
      claim_organization_email,
      claim_verification_note
    );

    return;
  end if;

  raise exception 'Organization cannot be claimed' using errcode = '42501';
end;
$$;


-- Approving a claim makes the claimant the owner. Approval only set the owner
-- when there was none, so an approved challenge left the previous owner in
-- place. A curator approving a challenge now replaces the previous owner, as
-- the moderation spec describes.

CREATE OR REPLACE FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text" DEFAULT NULL::"text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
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


ALTER FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text") OWNER TO "postgres";
