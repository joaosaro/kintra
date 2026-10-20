-- Drop the "boardgames" category and fold it into "leisure".
--
-- `primary_category` moves to leisure. In the secondary `categories` list,
-- boardgames becomes leisure, then the list drops the primary category and
-- duplicates (keeping first-seen order), matching what the submission form
-- writes. Community ideas share the same category keys.

CREATE OR REPLACE FUNCTION "private"."remap_boardgames_categories"(
    "categories" "text"[],
    "primary_category" "text"
) RETURNS "text"[]
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(pg_catalog.array_agg(category order by first_position), '{}'::text[])
  from (
    select category, pg_catalog.min(position) as first_position
    from pg_catalog.unnest(
      pg_catalog.array_replace(categories, 'boardgames', 'leisure')
    ) with ordinality as entries(category, position)
    where category is distinct from primary_category
    group by category
  ) as deduplicated;
$$;

UPDATE "public"."spaces"
SET
  "primary_category" = case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end,
  "categories" = "private"."remap_boardgames_categories"(
    "categories",
    case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end
  )
WHERE "primary_category" = 'boardgames' OR 'boardgames' = ANY ("categories");

UPDATE "public"."initiatives"
SET
  "primary_category" = case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end,
  "categories" = "private"."remap_boardgames_categories"(
    "categories",
    case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end
  )
WHERE "primary_category" = 'boardgames' OR 'boardgames' = ANY ("categories");

UPDATE "public"."umbrella_organizations"
SET
  "primary_category" = case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end,
  "categories" = "private"."remap_boardgames_categories"(
    "categories",
    case when "primary_category" = 'boardgames' then 'leisure' else "primary_category" end
  )
WHERE "primary_category" = 'boardgames' OR 'boardgames' = ANY ("categories");

UPDATE "public"."community_ideas"
SET "category" = 'leisure'
WHERE "category" = 'boardgames';

DROP FUNCTION "private"."remap_boardgames_categories"("text"[], "text");

ALTER TABLE "public"."spaces"
  DROP CONSTRAINT "spaces_primary_category_check",
  ADD CONSTRAINT "spaces_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"]))));

ALTER TABLE "public"."initiatives"
  DROP CONSTRAINT "initiatives_primary_category_check",
  ADD CONSTRAINT "initiatives_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"]))));

ALTER TABLE "public"."umbrella_organizations"
  DROP CONSTRAINT "umbrella_organizations_primary_category_check",
  ADD CONSTRAINT "umbrella_organizations_primary_category_check" CHECK ((("primary_category" IS NULL) OR ("primary_category" = ANY (ARRAY['food'::"text", 'culture'::"text", 'environment'::"text", 'housing'::"text", 'education'::"text", 'mobility'::"text", 'leisure'::"text", 'health'::"text", 'sports'::"text", 'other'::"text"]))));
