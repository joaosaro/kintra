-- Turn the "claim its profile" checkbox on the submission form into a real
-- ownership claim.
--
-- The checkbox only added a sentence to supporting_note, so approving the
-- submission never created a claim and the submitter had to find the claim page
-- on their own. Store the request on the entry and, when a curator approves it,
-- open a pending claim for the submitter in the ownership review queue.

ALTER TABLE "public"."spaces"
    ADD COLUMN IF NOT EXISTS "claim_requested" boolean DEFAULT false NOT NULL;

ALTER TABLE "public"."initiatives"
    ADD COLUMN IF NOT EXISTS "claim_requested" boolean DEFAULT false NOT NULL;

-- Appended last so the view can be replaced in place. Umbrella organizations
-- are never submitted through the form.
CREATE OR REPLACE VIEW "public"."directory_entries" WITH ("security_invoker"='true') AS
 SELECT 'space'::"text" AS "entry_type",
    "spaces"."id",
    "spaces"."slug",
    "spaces"."name",
    "spaces"."acronym",
    "spaces"."owner_user_id",
    "spaces"."status",
    "spaces"."primary_category",
    "spaces"."categories",
    "spaces"."neighborhood",
    "spaces"."city",
    "spaces"."short_description",
    "spaces"."description",
    "spaces"."entrance_criteria",
    "spaces"."organization_legal_form",
    "spaces"."address",
    "spaces"."postal_code",
    "spaces"."website_url",
    "spaces"."email",
    "spaces"."contact_email",
    "spaces"."phone",
    "spaces"."location_visibility",
    "spaces"."latitude",
    "spaces"."longitude",
    "spaces"."tags",
    "spaces"."quote",
    "spaces"."activity_label",
    "spaces"."hours_label",
    "spaces"."activities",
    "spaces"."support_options",
    "spaces"."recommendations",
    "spaces"."submitter_id",
    "spaces"."submitter_relationship",
    "spaces"."source_url",
    "spaces"."supporting_note",
    "spaces"."submitted_at",
    "spaces"."public_position_status",
    "spaces"."public_position_text",
    "spaces"."religious_affiliation_status",
    "spaces"."religious_affiliation_text",
    "spaces"."logo_object_path",
    "spaces"."logo_original_name",
    "spaces"."logo_mime_type",
    "spaces"."logo_byte_size",
    false AS "is_umbrella",
    "spaces"."umbrella_organization_id",
    "spaces"."umbrella_relationship_label",
    "spaces"."umbrella_sort_order",
    "spaces"."umbrella_aliases",
    "spaces"."created_at",
    "spaces"."updated_at",
    "spaces"."location_area",
    "spaces"."claim_requested"
   FROM "public"."spaces"
UNION ALL
 SELECT 'initiative'::"text" AS "entry_type",
    "initiatives"."id",
    "initiatives"."slug",
    "initiatives"."name",
    "initiatives"."acronym",
    "initiatives"."owner_user_id",
    "initiatives"."status",
    "initiatives"."primary_category",
    "initiatives"."categories",
    "initiatives"."neighborhood",
    "initiatives"."city",
    "initiatives"."short_description",
    "initiatives"."description",
    "initiatives"."entrance_criteria",
    "initiatives"."organization_legal_form",
    "initiatives"."address",
    "initiatives"."postal_code",
    "initiatives"."website_url",
    "initiatives"."email",
    "initiatives"."contact_email",
    "initiatives"."phone",
    "initiatives"."location_visibility",
    "initiatives"."latitude",
    "initiatives"."longitude",
    "initiatives"."tags",
    "initiatives"."quote",
    "initiatives"."activity_label",
    "initiatives"."hours_label",
    "initiatives"."activities",
    "initiatives"."support_options",
    "initiatives"."recommendations",
    "initiatives"."submitter_id",
    "initiatives"."submitter_relationship",
    "initiatives"."source_url",
    "initiatives"."supporting_note",
    "initiatives"."submitted_at",
    "initiatives"."public_position_status",
    "initiatives"."public_position_text",
    "initiatives"."religious_affiliation_status",
    "initiatives"."religious_affiliation_text",
    "initiatives"."logo_object_path",
    "initiatives"."logo_original_name",
    "initiatives"."logo_mime_type",
    "initiatives"."logo_byte_size",
    false AS "is_umbrella",
    "initiatives"."umbrella_organization_id",
    "initiatives"."umbrella_relationship_label",
    "initiatives"."umbrella_sort_order",
    "initiatives"."umbrella_aliases",
    "initiatives"."created_at",
    "initiatives"."updated_at",
    "initiatives"."location_area",
    "initiatives"."claim_requested"
   FROM "public"."initiatives"
UNION ALL
 SELECT 'umbrella_organization'::"text" AS "entry_type",
    "umbrella_organizations"."id",
    "umbrella_organizations"."slug",
    "umbrella_organizations"."name",
    "umbrella_organizations"."acronym",
    NULL::"uuid" AS "owner_user_id",
    "umbrella_organizations"."status",
    "umbrella_organizations"."primary_category",
    "umbrella_organizations"."categories",
    "umbrella_organizations"."neighborhood",
    "umbrella_organizations"."city",
    "umbrella_organizations"."short_description",
    "umbrella_organizations"."description",
    NULL::"text" AS "entrance_criteria",
    "umbrella_organizations"."organization_legal_form",
    "umbrella_organizations"."address",
    "umbrella_organizations"."postal_code",
    "umbrella_organizations"."website_url",
    "umbrella_organizations"."email",
    "umbrella_organizations"."contact_email",
    "umbrella_organizations"."phone",
    "umbrella_organizations"."location_visibility",
    "umbrella_organizations"."latitude",
    "umbrella_organizations"."longitude",
    "umbrella_organizations"."tags",
    "umbrella_organizations"."quote",
    "umbrella_organizations"."activity_label",
    "umbrella_organizations"."hours_label",
    "umbrella_organizations"."activities",
    "umbrella_organizations"."support_options",
    "umbrella_organizations"."recommendations",
    NULL::"uuid" AS "submitter_id",
    ''::"text" AS "submitter_relationship",
    "umbrella_organizations"."source_url",
    "umbrella_organizations"."supporting_note",
    NULL::timestamp with time zone AS "submitted_at",
    "umbrella_organizations"."public_position_status",
    "umbrella_organizations"."public_position_text",
    "umbrella_organizations"."religious_affiliation_status",
    "umbrella_organizations"."religious_affiliation_text",
    "umbrella_organizations"."logo_object_path",
    "umbrella_organizations"."logo_original_name",
    "umbrella_organizations"."logo_mime_type",
    "umbrella_organizations"."logo_byte_size",
    true AS "is_umbrella",
    NULL::"uuid" AS "umbrella_organization_id",
    NULL::"text" AS "umbrella_relationship_label",
    0 AS "umbrella_sort_order",
    "umbrella_organizations"."umbrella_aliases",
    "umbrella_organizations"."created_at",
    "umbrella_organizations"."updated_at",
    "umbrella_organizations"."location_area",
    false AS "claim_requested"
   FROM "public"."umbrella_organizations";

CREATE OR REPLACE FUNCTION "private"."approve_directory_entry"("entry_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  result public.directory_entries;
  approved_space public.spaces;
  approved_initiative public.initiatives;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into approved_space;

  if approved_space.id is not null then
    if approved_space.claim_requested
      and approved_space.submitter_id is not null
      and approved_space.owner_user_id is distinct from approved_space.submitter_id
    then
      insert into public.spaces_claims (
        space_id,
        claimant_user_id,
        relationship,
        organization_email,
        verification_note
      )
      values (
        approved_space.id,
        approved_space.submitter_id,
        coalesce(nullif(approved_space.submitter_relationship, ''), 'Organization representative'),
        coalesce(
          nullif(approved_space.contact_email, ''),
          (select email from auth.users where id = approved_space.submitter_id),
          ''
        ),
        coalesce(
          nullif(approved_space.supporting_note, ''),
          'Requested when submitting this community.'
        )
      )
      on conflict do nothing;
    end if;

    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into approved_initiative;

  if approved_initiative.id is null then
    raise exception 'Entry not found or not pending review';
  end if;

  if approved_initiative.claim_requested
    and approved_initiative.submitter_id is not null
    and approved_initiative.owner_user_id is distinct from approved_initiative.submitter_id
  then
    insert into public.initiatives_claims (
      initiative_id,
      claimant_user_id,
      relationship,
      organization_email,
      verification_note
    )
    values (
      approved_initiative.id,
      approved_initiative.submitter_id,
      coalesce(nullif(approved_initiative.submitter_relationship, ''), 'Organization representative'),
      coalesce(
        nullif(approved_initiative.contact_email, ''),
        (select email from auth.users where id = approved_initiative.submitter_id),
        ''
      ),
      coalesce(
        nullif(approved_initiative.supporting_note, ''),
        'Requested when submitting this community.'
      )
    )
    on conflict do nothing;
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;
