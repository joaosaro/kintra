-- Drop the unused organization tags.
--
-- No form ever let owners or curators edit tags (only seed migrations wrote
-- them) and the app no longer reads them: the profile chips were removed. Drop
-- the column from spaces, initiatives and umbrella_organizations.
--
-- Safety:
-- - The values are archived first in private.organization_tags_archive (not
--   exposed through the API), so the drop can be undone with the rollback at
--   the end of this file.
-- - The two directory views are replaced in place, not dropped: functions such
--   as private.approve_directory_entry return public.directory_entries, so a
--   drop would cascade to them and change the views' row types and grants.
--   Their "tags" column stays, always empty, so the views keep the same
--   columns and any client still selecting it (an older deployment) keeps
--   working.
-- - Apply with apply_migration, not `supabase db push`: the production
--   migration history is missing some versions that were applied by hand.

SET LOCAL lock_timeout = '5s';

CREATE TABLE "private"."organization_tags_archive" (
    "entry_type" "text" NOT NULL,
    "id" "uuid" NOT NULL,
    "tags" "text"[] NOT NULL,
    "archived_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    PRIMARY KEY ("entry_type", "id")
);

REVOKE ALL ON TABLE "private"."organization_tags_archive" FROM PUBLIC, "anon", "authenticated";

INSERT INTO "private"."organization_tags_archive" ("entry_type", "id", "tags")
SELECT 'space', "id", "tags" FROM "public"."spaces" WHERE "cardinality"("tags") > 0
UNION ALL
SELECT 'initiative', "id", "tags" FROM "public"."initiatives" WHERE "cardinality"("tags") > 0
UNION ALL
SELECT 'umbrella_organization', "id", "tags" FROM "public"."umbrella_organizations" WHERE "cardinality"("tags") > 0;

-- Same views as 20261019111613_submission_claim_request.sql and
-- 20261020090000_listing_score_profile_fields.sql, with "tags" read as an
-- empty array instead of from the tables.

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
    '{}'::"text"[] AS "tags",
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
    '{}'::"text"[] AS "tags",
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
    '{}'::"text"[] AS "tags",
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

CREATE OR REPLACE VIEW "public"."public_directory_entries" WITH ("security_barrier"='true') AS
 SELECT 'space'::"text" AS "entry_type",
    "spaces"."id",
    "spaces"."slug",
    "spaces"."name",
    "spaces"."acronym",
    "spaces"."status",
    "spaces"."primary_category",
    "spaces"."categories",
    "spaces"."neighborhood",
    "spaces"."city",
    "spaces"."description",
    "spaces"."entrance_criteria",
    "spaces"."organization_legal_form",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "spaces"."website_url",
    "spaces"."contact_email",
    "spaces"."phone",
    "spaces"."location_visibility",
        CASE
            WHEN ("spaces"."location_visibility" IS NOT NULL) THEN "spaces"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("spaces"."location_visibility" IS NOT NULL) THEN "spaces"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "spaces"."quote",
    "spaces"."activity_label",
    "spaces"."hours_label",
    "spaces"."activities",
    "spaces"."support_options",
    "spaces"."recommendations",
    "spaces"."public_position_status",
    "spaces"."public_position_text",
    "spaces"."religious_affiliation_status",
    "spaces"."religious_affiliation_text",
    false AS "is_umbrella",
    "spaces"."umbrella_organization_id",
    "spaces"."umbrella_relationship_label",
    "spaces"."umbrella_sort_order",
    "spaces"."umbrella_aliases",
    "spaces"."updated_at",
    ("spaces"."owner_user_id" IS NOT NULL) AS "has_verified_owner",
    "private"."directory_listing_score"(("spaces"."owner_user_id" IS NOT NULL), "spaces"."support_options", "spaces"."quote", "spaces"."updated_at", "spaces"."description", "spaces"."short_description", ((("spaces"."location_visibility" = 'exact'::"text") AND "spaces"."latitude" IS NOT NULL AND "spaces"."longitude" IS NOT NULL) OR ("spaces"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "spaces"."website_url", "spaces"."contact_email", "spaces"."phone", "connections"."connection_count", "spaces"."entrance_criteria", ("spaces"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "spaces"."location_area"
   FROM "public"."spaces"
     CROSS JOIN LATERAL ( SELECT ((pg_catalog.count(*))::integer +
                CASE
                    WHEN (("spaces"."owner_user_id" IS NOT NULL) AND (NOT COALESCE(pg_catalog.bool_or(("affiliations"."user_id" = "spaces"."owner_user_id")), false))) THEN 1
                    ELSE 0
                END) AS "connection_count"
           FROM "public"."spaces_member_affiliations" "affiliations"
          WHERE ("affiliations"."space_id" = "spaces"."id")) "connections"
     CROSS JOIN LATERAL ( SELECT (pg_catalog.count(*))::integer AS "photo_count"
           FROM "public"."spaces_photos" "photos"
          WHERE ("photos"."space_id" = "spaces"."id")) "photos"
  WHERE ("spaces"."status" = 'approved'::"text")
UNION ALL
 SELECT 'initiative'::"text" AS "entry_type",
    "initiatives"."id",
    "initiatives"."slug",
    "initiatives"."name",
    "initiatives"."acronym",
    "initiatives"."status",
    "initiatives"."primary_category",
    "initiatives"."categories",
    "initiatives"."neighborhood",
    "initiatives"."city",
    "initiatives"."description",
    "initiatives"."entrance_criteria",
    "initiatives"."organization_legal_form",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "initiatives"."website_url",
    "initiatives"."contact_email",
    "initiatives"."phone",
    "initiatives"."location_visibility",
        CASE
            WHEN ("initiatives"."location_visibility" IS NOT NULL) THEN "initiatives"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("initiatives"."location_visibility" IS NOT NULL) THEN "initiatives"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "initiatives"."quote",
    "initiatives"."activity_label",
    "initiatives"."hours_label",
    "initiatives"."activities",
    "initiatives"."support_options",
    "initiatives"."recommendations",
    "initiatives"."public_position_status",
    "initiatives"."public_position_text",
    "initiatives"."religious_affiliation_status",
    "initiatives"."religious_affiliation_text",
    false AS "is_umbrella",
    "initiatives"."umbrella_organization_id",
    "initiatives"."umbrella_relationship_label",
    "initiatives"."umbrella_sort_order",
    "initiatives"."umbrella_aliases",
    "initiatives"."updated_at",
    ("initiatives"."owner_user_id" IS NOT NULL) AS "has_verified_owner",
    "private"."directory_listing_score"(("initiatives"."owner_user_id" IS NOT NULL), "initiatives"."support_options", "initiatives"."quote", "initiatives"."updated_at", "initiatives"."description", "initiatives"."short_description", ((("initiatives"."location_visibility" = 'exact'::"text") AND "initiatives"."latitude" IS NOT NULL AND "initiatives"."longitude" IS NOT NULL) OR ("initiatives"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "initiatives"."website_url", "initiatives"."contact_email", "initiatives"."phone", "connections"."connection_count", "initiatives"."entrance_criteria", ("initiatives"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "initiatives"."location_area"
   FROM "public"."initiatives"
     CROSS JOIN LATERAL ( SELECT ((pg_catalog.count(*))::integer +
                CASE
                    WHEN (("initiatives"."owner_user_id" IS NOT NULL) AND (NOT COALESCE(pg_catalog.bool_or(("affiliations"."user_id" = "initiatives"."owner_user_id")), false))) THEN 1
                    ELSE 0
                END) AS "connection_count"
           FROM "public"."initiatives_member_affiliations" "affiliations"
          WHERE ("affiliations"."initiative_id" = "initiatives"."id")) "connections"
     CROSS JOIN LATERAL ( SELECT (pg_catalog.count(*))::integer AS "photo_count"
           FROM "public"."initiatives_photos" "photos"
          WHERE ("photos"."initiative_id" = "initiatives"."id")) "photos"
  WHERE ("initiatives"."status" = 'approved'::"text")
UNION ALL
 SELECT 'umbrella_organization'::"text" AS "entry_type",
    "umbrella_organizations"."id",
    "umbrella_organizations"."slug",
    "umbrella_organizations"."name",
    "umbrella_organizations"."acronym",
    "umbrella_organizations"."status",
    "umbrella_organizations"."primary_category",
    "umbrella_organizations"."categories",
    "umbrella_organizations"."neighborhood",
    "umbrella_organizations"."city",
    "umbrella_organizations"."description",
    NULL::"text" AS "entrance_criteria",
    "umbrella_organizations"."organization_legal_form",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "umbrella_organizations"."website_url",
    "umbrella_organizations"."contact_email",
    "umbrella_organizations"."phone",
    "umbrella_organizations"."location_visibility",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" IS NOT NULL) THEN "umbrella_organizations"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" IS NOT NULL) THEN "umbrella_organizations"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "umbrella_organizations"."quote",
    "umbrella_organizations"."activity_label",
    "umbrella_organizations"."hours_label",
    "umbrella_organizations"."activities",
    "umbrella_organizations"."support_options",
    "umbrella_organizations"."recommendations",
    "umbrella_organizations"."public_position_status",
    "umbrella_organizations"."public_position_text",
    "umbrella_organizations"."religious_affiliation_status",
    "umbrella_organizations"."religious_affiliation_text",
    true AS "is_umbrella",
    NULL::"uuid" AS "umbrella_organization_id",
    NULL::"text" AS "umbrella_relationship_label",
    0 AS "umbrella_sort_order",
    "umbrella_organizations"."umbrella_aliases",
    "umbrella_organizations"."updated_at",
    false AS "has_verified_owner",
    "private"."directory_listing_score"(false, "umbrella_organizations"."support_options", "umbrella_organizations"."quote", "umbrella_organizations"."updated_at", "umbrella_organizations"."description", "umbrella_organizations"."short_description", ((("umbrella_organizations"."location_visibility" = 'exact'::"text") AND "umbrella_organizations"."latitude" IS NOT NULL AND "umbrella_organizations"."longitude" IS NOT NULL) OR ("umbrella_organizations"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "umbrella_organizations"."website_url", "umbrella_organizations"."contact_email", "umbrella_organizations"."phone", "connections"."connection_count", NULL::"text", ("umbrella_organizations"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "umbrella_organizations"."location_area"
   FROM "public"."umbrella_organizations"
     CROSS JOIN LATERAL ( SELECT 0 AS "connection_count") "connections"
     CROSS JOIN LATERAL ( SELECT 0 AS "photo_count") "photos"
  WHERE ("umbrella_organizations"."status" = 'approved'::"text");

COMMENT ON COLUMN "public"."directory_entries"."tags" IS 'Always empty. Organization tags were removed in 2026-11; the column is kept so the view''s columns and row type stay unchanged.';
COMMENT ON COLUMN "public"."public_directory_entries"."tags" IS 'Always empty. Organization tags were removed in 2026-11; the column is kept so the view''s columns stay unchanged.';

ALTER TABLE "public"."spaces" DROP COLUMN "tags";
ALTER TABLE "public"."initiatives" DROP COLUMN "tags";
ALTER TABLE "public"."umbrella_organizations" DROP COLUMN "tags";

-- Rollback (run as one transaction):
--
--   ALTER TABLE "public"."spaces" ADD COLUMN "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL;
--   ALTER TABLE "public"."initiatives" ADD COLUMN "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL;
--   ALTER TABLE "public"."umbrella_organizations" ADD COLUMN "tags" "text"[] DEFAULT '{}'::"text"[] NOT NULL;
--   UPDATE "public"."spaces" t SET "tags" = a."tags" FROM "private"."organization_tags_archive" a WHERE a."entry_type" = 'space' AND a."id" = t."id";
--   UPDATE "public"."initiatives" t SET "tags" = a."tags" FROM "private"."organization_tags_archive" a WHERE a."entry_type" = 'initiative' AND a."id" = t."id";
--   UPDATE "public"."umbrella_organizations" t SET "tags" = a."tags" FROM "private"."organization_tags_archive" a WHERE a."entry_type" = 'umbrella_organization' AND a."id" = t."id";
--
-- then re-run both CREATE OR REPLACE VIEW statements above with each
-- '{}'::"text"[] AS "tags" line set back to "spaces"."tags",
-- "initiatives"."tags" and "umbrella_organizations"."tags", and
-- COMMENT ON COLUMN ... "tags" IS NULL for both views.
