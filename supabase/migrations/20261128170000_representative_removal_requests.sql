-- Two fixes for removal requests on organizations with representatives.

-- Representatives lose sight of a colleague's request once approving it
-- archives the organization, because the policy only matched published entries.
-- Anyone who still represents the entry can now read the outcome.
DROP POLICY "organization_removal_requests_select_scoped" ON "public"."organization_removal_requests";
CREATE POLICY "organization_removal_requests_select_scoped" ON "public"."organization_removal_requests" FOR SELECT TO "authenticated" USING ((("requester_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."has_representative_row"("organization_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));

-- Replacing a representative closes their pending removal request. Leaving
-- voluntarily keeps it. Both the previous and the new app work with this.
CREATE OR REPLACE FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text" DEFAULT NULL::"text", "replace_user_ids" "uuid"[] DEFAULT NULL::"uuid"[]) RETURNS "jsonb"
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
      perform 1 from public.spaces where id = reviewed_space_claim.space_id for update;

      -- A pending removal request from someone who loses access is closed, so it
      -- cannot archive the organization later or block a new request.
      with removed as (
        delete from public.spaces_representatives
        where space_id = reviewed_space_claim.space_id
          and user_id <> reviewed_space_claim.claimant_user_id
          and (replace_user_ids is null or user_id = any (replace_user_ids))
        returning user_id
      )
      update public.organization_removal_requests
      set
        status = 'rejected',
        reviewed_by_user_id = (select auth.uid()),
        reviewed_at = now(),
        review_note = 'Closed because the person who asked no longer represents this organization.'
      where organization_id = reviewed_space_claim.space_id
        and status = 'pending'
        and requester_user_id in (select user_id from removed);

      insert into public.spaces_representatives (space_id, user_id, source)
      values (reviewed_space_claim.space_id, reviewed_space_claim.claimant_user_id, 'claim')
      on conflict do nothing;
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
    perform 1 from public.initiatives where id = reviewed_initiative_claim.initiative_id for update;

    -- A pending removal request from someone who loses access is closed, so it
    -- cannot archive the organization later or block a new request.
    with removed as (
      delete from public.initiatives_representatives
      where initiative_id = reviewed_initiative_claim.initiative_id
        and user_id <> reviewed_initiative_claim.claimant_user_id
        and (replace_user_ids is null or user_id = any (replace_user_ids))
      returning user_id
    )
    update public.organization_removal_requests
    set
      status = 'rejected',
      reviewed_by_user_id = (select auth.uid()),
      reviewed_at = now(),
      review_note = 'Closed because the person who asked no longer represents this organization.'
    where organization_id = reviewed_initiative_claim.initiative_id
      and status = 'pending'
      and requester_user_id in (select user_id from removed);

    insert into public.initiatives_representatives (initiative_id, user_id, source)
    values (reviewed_initiative_claim.initiative_id, reviewed_initiative_claim.claimant_user_id, 'claim')
    on conflict do nothing;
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

-- The server's admin client updates spaces and initiatives, for example to clear
-- logos when an account is deleted, which runs the protection triggers. They
-- call into the private schema. Production already lets service_role use the
-- schema and run has_role, but the repository did not, so account deletion failed
-- on databases built from it. has_representative_row was granted to neither, so
-- a server update of a protected field failed in production.
GRANT USAGE ON SCHEMA "private" TO "service_role";
GRANT EXECUTE ON FUNCTION "private"."has_role"("public"."app_role") TO "service_role";
GRANT EXECUTE ON FUNCTION "private"."has_representative_row"("uuid") TO "service_role";
