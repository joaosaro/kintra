-- Let signed-in users claim an organization nobody owns yet.
--
-- spaces_select_scoped and initiatives_select_scoped only show a row to its
-- submitter, its owner, or a curator. The *_claims_insert_own policies check
-- the organization with a subquery that runs under those policies, so an
-- ordinary user could never see the organization they were claiming and every
-- insert was rejected. This function checks the organization as the database
-- owner and inserts the claim for auth.uid().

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
      and owner_user_id is null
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
      and owner_user_id is null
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


ALTER FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") TO "service_role";
