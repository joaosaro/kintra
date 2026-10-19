-- Rebalance the browse order: "how to join" becomes part of the profile, and
-- connections and a complete profile get more weight than recent updates.
--
-- Listing score: verified owner (256), updated in the last 30 days (30),
-- connections (5 each, up to 10 people, so up to 50), and profile fields
-- (up to 165): how to join, from support options or quote (100), entrance
-- criteria (25), and 5 each for description, short description, logo, 2 or
-- more photos, public location, website, email, phone. The owner still
-- outweighs everything else combined (245); the rest add up together.
-- Curator-set disclosures (public position, religious affiliation) are left
-- out because owners cannot edit them.
-- The app breaks ties beyond the connection cap with the raw connection count.
-- The About page's Transparency tab explains this order publicly; keep both in
-- sync.

CREATE OR REPLACE FUNCTION "private"."directory_listing_score"(
    "has_owner" boolean,
    "support_options" "jsonb",
    "quote" "text",
    "updated_at" timestamp with time zone,
    "description" "text",
    "short_description" "text",
    "has_public_location" boolean,
    "website_url" "text",
    "contact_email" "text",
    "phone" "text",
    "connection_count" integer,
    "entrance_criteria" "text",
    "has_logo" boolean,
    "photo_count" integer
) RETURNS integer
    LANGUAGE "sql" STABLE
    SET "search_path" TO ''
    AS $$
  select
    (case when coalesce(has_owner, false) then 256 else 0 end)
    + (case
        when (pg_catalog.jsonb_typeof(support_options) = 'array'
              and pg_catalog.jsonb_array_length(support_options) > 0)
          or coalesce(pg_catalog.btrim(quote), '') <> ''
        then 100 else 0
      end)
    + (case when updated_at >= pg_catalog.now() - interval '30 days' then 30 else 0 end)
    + 5 * least(greatest(coalesce(connection_count, 0), 0), 10)
    + (case when coalesce(pg_catalog.btrim(description), '') <> '' then 5 else 0 end)
    + (case when coalesce(pg_catalog.btrim(short_description), '') <> '' then 5 else 0 end)
    + (case when coalesce(pg_catalog.btrim(entrance_criteria), '') <> '' then 25 else 0 end)
    + (case when coalesce(has_logo, false) then 5 else 0 end)
    + (case when coalesce(photo_count, 0) >= 2 then 5 else 0 end)
    + (case when coalesce(has_public_location, false) then 5 else 0 end)
    + (case when coalesce(pg_catalog.btrim(website_url), '') <> '' then 5 else 0 end)
    + (case when coalesce(pg_catalog.btrim(contact_email), '') <> '' then 5 else 0 end)
    + (case when coalesce(pg_catalog.btrim(phone), '') <> '' then 5 else 0 end);
$$;

ALTER FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer, "text", boolean, integer) OWNER TO "postgres";

REVOKE ALL ON FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer, "text", boolean, integer) FROM PUBLIC;
GRANT ALL ON FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer, "text", boolean, integer) TO "anon";
GRANT ALL ON FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer, "text", boolean, integer) TO "authenticated";
GRANT ALL ON FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer, "text", boolean, integer) TO "service_role";

-- Same view as 20261017140000_area_entries_public_pin.sql, with the logo,
-- entrance criteria and photo count passed to the score. Only the score is
-- public; the photo count itself is not exposed.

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
    "private"."directory_listing_score"(false, "umbrella_organizations"."support_options", "umbrella_organizations"."quote", "umbrella_organizations"."updated_at", "umbrella_organizations"."description", "umbrella_organizations"."short_description", ((("umbrella_organizations"."location_visibility" = 'exact'::"text") AND "umbrella_organizations"."latitude" IS NOT NULL AND "umbrella_organizations"."longitude" IS NOT NULL) OR ("umbrella_organizations"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "umbrella_organizations"."website_url", "umbrella_organizations"."contact_email", "umbrella_organizations"."phone", "connections"."connection_count", NULL::"text", ("umbrella_organizations"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "umbrella_organizations"."location_area"
   FROM "public"."umbrella_organizations"
     CROSS JOIN LATERAL ( SELECT 0 AS "connection_count") "connections"
     CROSS JOIN LATERAL ( SELECT 0 AS "photo_count") "photos"
  WHERE ("umbrella_organizations"."status" = 'approved'::"text");

DROP FUNCTION "private"."directory_listing_score"(boolean, "jsonb", "text", timestamp with time zone, "text", "text", boolean, "text", "text", "text", integer);

-- Photos now change the public score, so they bump the cache version.
CREATE OR REPLACE TRIGGER "spaces_photos_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE OF "space_id" ON "public"."spaces_photos" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();

CREATE OR REPLACE TRIGGER "initiatives_photos_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE OF "initiative_id" ON "public"."initiatives_photos" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();

-- New versioned index URLs, so cached indexes with the old scores are not reused.
UPDATE "public"."directory_meta" SET "version" = "version" + 1, "updated_at" = pg_catalog.now() WHERE "id";
