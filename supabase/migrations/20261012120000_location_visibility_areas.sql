-- Location visibility is now exact, neighborhood or city.
--
-- Exact entries keep their pin. Neighborhood and city entries no longer expose
-- coordinates at all: the app places them at the center of their area and
-- draws the area's shape. "approximate" (a jittered pin) and
-- "neighborhood_only" both become "neighborhood".

-- The area an entry is shown in when its address is private, as a key into the
-- app's generated areas ("Lisbon|Arroios / Anjos" or "Cascais"). The app sets
-- it on save from the picked neighborhood, the private pin or the parish name.
ALTER TABLE "public"."spaces" ADD COLUMN "location_area" "text";
ALTER TABLE "public"."initiatives" ADD COLUMN "location_area" "text";
ALTER TABLE "public"."umbrella_organizations" ADD COLUMN "location_area" "text";

ALTER TABLE "public"."spaces" DROP CONSTRAINT "spaces_location_visibility_check";
ALTER TABLE "public"."initiatives" DROP CONSTRAINT "initiatives_location_visibility_check";
ALTER TABLE "public"."umbrella_organizations" DROP CONSTRAINT "umbrella_organizations_location_visibility_check";

-- Remapping is not an edit by the organization, so keep updated_at as is.
ALTER TABLE "public"."spaces" DISABLE TRIGGER "spaces_set_updated_at";
ALTER TABLE "public"."initiatives" DISABLE TRIGGER "initiatives_set_updated_at";
ALTER TABLE "public"."umbrella_organizations" DISABLE TRIGGER "umbrella_organizations_set_updated_at";

UPDATE "public"."spaces" SET "location_visibility" = 'neighborhood'
  WHERE "location_visibility" IN ('approximate', 'neighborhood_only');
UPDATE "public"."initiatives" SET "location_visibility" = 'neighborhood'
  WHERE "location_visibility" IN ('approximate', 'neighborhood_only');
UPDATE "public"."umbrella_organizations" SET "location_visibility" = 'neighborhood'
  WHERE "location_visibility" IN ('approximate', 'neighborhood_only');

ALTER TABLE "public"."spaces" ENABLE TRIGGER "spaces_set_updated_at";
ALTER TABLE "public"."initiatives" ENABLE TRIGGER "initiatives_set_updated_at";
ALTER TABLE "public"."umbrella_organizations" ENABLE TRIGGER "umbrella_organizations_set_updated_at";

ALTER TABLE "public"."spaces" ADD CONSTRAINT "spaces_location_visibility_check"
  CHECK ("location_visibility" IS NULL OR "location_visibility" = ANY (ARRAY['exact'::"text", 'neighborhood'::"text", 'city'::"text"]));
ALTER TABLE "public"."initiatives" ADD CONSTRAINT "initiatives_location_visibility_check"
  CHECK ("location_visibility" IS NULL OR "location_visibility" = ANY (ARRAY['exact'::"text", 'neighborhood'::"text", 'city'::"text"]));
ALTER TABLE "public"."umbrella_organizations" ADD CONSTRAINT "umbrella_organizations_location_visibility_check"
  CHECK ("location_visibility" IS NULL OR "location_visibility" = ANY (ARRAY['exact'::"text", 'neighborhood'::"text", 'city'::"text"]));

-- Only exact entries publish coordinates. Neighborhood and city entries still
-- count as having a public location for the listing score, and expose their
-- area key, never their stored address or pin.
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
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    "spaces"."tags",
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
    "private"."directory_listing_score"(("spaces"."owner_user_id" IS NOT NULL), "spaces"."support_options", "spaces"."quote", "spaces"."updated_at", "spaces"."description", "spaces"."short_description", ((("spaces"."location_visibility" = 'exact'::"text") AND "spaces"."latitude" IS NOT NULL AND "spaces"."longitude" IS NOT NULL) OR ("spaces"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "spaces"."website_url", "spaces"."contact_email", "spaces"."phone", "connections"."connection_count") AS "listing_score",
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
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    "initiatives"."tags",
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
    "private"."directory_listing_score"(("initiatives"."owner_user_id" IS NOT NULL), "initiatives"."support_options", "initiatives"."quote", "initiatives"."updated_at", "initiatives"."description", "initiatives"."short_description", ((("initiatives"."location_visibility" = 'exact'::"text") AND "initiatives"."latitude" IS NOT NULL AND "initiatives"."longitude" IS NOT NULL) OR ("initiatives"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "initiatives"."website_url", "initiatives"."contact_email", "initiatives"."phone", "connections"."connection_count") AS "listing_score",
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
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    "umbrella_organizations"."tags",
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
    "private"."directory_listing_score"(false, "umbrella_organizations"."support_options", "umbrella_organizations"."quote", "umbrella_organizations"."updated_at", "umbrella_organizations"."description", "umbrella_organizations"."short_description", ((("umbrella_organizations"."location_visibility" = 'exact'::"text") AND "umbrella_organizations"."latitude" IS NOT NULL AND "umbrella_organizations"."longitude" IS NOT NULL) OR ("umbrella_organizations"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "umbrella_organizations"."website_url", "umbrella_organizations"."contact_email", "umbrella_organizations"."phone", "connections"."connection_count") AS "listing_score",
    "connections"."connection_count",
    "umbrella_organizations"."location_area"
   FROM "public"."umbrella_organizations"
     CROSS JOIN LATERAL ( SELECT 0 AS "connection_count") "connections"
  WHERE ("umbrella_organizations"."status" = 'approved'::"text");
