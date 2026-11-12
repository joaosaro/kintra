-- Categories become curator-managed data instead of a hard-coded list.
--
-- public.categories holds every category: its stable key (what organizations and community ideas
-- store), its Portuguese and English names, and the preset icon and colour palette it uses. The
-- presets themselves live in the app (app/lib/categories/presets.ts); the database only stores
-- their ids.
--
-- primary_category on spaces, initiatives, and umbrella organizations, and community_ideas.category
-- now reference categories(key) instead of a fixed CHECK list. The secondary categories text[]
-- arrays cannot have foreign keys, so the only way to delete a category is delete_category(), which
-- moves every organization and idea to a replacement category first.
--
-- Any category change bumps the directory version so the immutable, versioned discovery data is
-- rebuilt with the new names and colours.

CREATE TABLE IF NOT EXISTS "public"."categories" (
    "key" "text" NOT NULL,
    "name_pt" "text" NOT NULL,
    "name_en" "text" NOT NULL,
    "icon" "text" NOT NULL,
    "palette" "text" NOT NULL,
    "position" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "categories_pkey" PRIMARY KEY ("key"),
    CONSTRAINT "categories_key_format" CHECK (("key" ~ '^[a-z][a-z0-9-]{1,39}$'::"text")),
    CONSTRAINT "categories_name_pt_length" CHECK ((("char_length"("btrim"("name_pt")) >= 1) AND ("char_length"("name_pt") <= 60))),
    CONSTRAINT "categories_name_en_length" CHECK ((("char_length"("btrim"("name_en")) >= 1) AND ("char_length"("name_en") <= 60))),
    CONSTRAINT "categories_icon_format" CHECK (("icon" ~ '^[a-z][a-z0-9-]{0,39}$'::"text")),
    CONSTRAINT "categories_palette_format" CHECK (("palette" ~ '^[a-z][a-z0-9-]{0,39}$'::"text"))
);

ALTER TABLE "public"."categories" OWNER TO "postgres";

COMMENT ON TABLE "public"."categories" IS 'Curator-managed organization and community idea categories. Icon and palette are ids of presets defined in the app.';

CREATE INDEX "categories_position_idx" ON "public"."categories" USING "btree" ("position", "key");

INSERT INTO "public"."categories" ("key", "name_pt", "name_en", "icon", "palette", "position")
VALUES
  ('food', 'Alimentação', 'Food', 'sprout', 'green', 10),
  ('culture', 'Arte e Cultura', 'Art and Culture', 'sun', 'coral', 20),
  ('environment', 'Ambiente', 'Environment', 'waves', 'teal', 30),
  ('housing', 'Habitação', 'Housing', 'house', 'amber', 40),
  ('education', 'Educação', 'Education', 'people', 'violet', 50),
  ('mobility', 'Mobilidade', 'Mobility', 'bicycle', 'sage', 60),
  ('leisure', 'Lazer', 'Leisure', 'swing', 'pink', 70),
  ('health', 'Saúde', 'Health', 'heart', 'rose', 80),
  ('sports', 'Desporto', 'Sports', 'ball', 'blue', 90),
  ('other', 'Outro', 'Other', 'clock', 'mauve', 1000)
ON CONFLICT ("key") DO NOTHING;

CREATE OR REPLACE TRIGGER "categories_set_updated_at" BEFORE UPDATE ON "public"."categories" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();

CREATE OR REPLACE TRIGGER "categories_bump_directory_version" AFTER INSERT OR DELETE OR UPDATE ON "public"."categories" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();

ALTER TABLE "public"."categories" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_select_all" ON "public"."categories" FOR SELECT TO "anon", "authenticated" USING (true);

CREATE POLICY "categories_insert_curator" ON "public"."categories" FOR INSERT TO "authenticated" WITH CHECK (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));

CREATE POLICY "categories_update_curator" ON "public"."categories" FOR UPDATE TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")) WITH CHECK (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));

REVOKE ALL ON TABLE "public"."categories" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."categories" TO "anon";
GRANT SELECT, INSERT ON TABLE "public"."categories" TO "authenticated";
-- The key is immutable once created: organizations and ideas store it.
GRANT UPDATE ("name_pt", "name_en", "icon", "palette", "position") ON TABLE "public"."categories" TO "authenticated";
GRANT ALL ON TABLE "public"."categories" TO "service_role";


-- Fixed CHECK lists become foreign keys to the managed table.
ALTER TABLE "public"."spaces"
  DROP CONSTRAINT IF EXISTS "spaces_primary_category_check",
  ADD CONSTRAINT "spaces_primary_category_fkey" FOREIGN KEY ("primary_category") REFERENCES "public"."categories"("key") ON DELETE RESTRICT;

ALTER TABLE "public"."initiatives"
  DROP CONSTRAINT IF EXISTS "initiatives_primary_category_check",
  ADD CONSTRAINT "initiatives_primary_category_fkey" FOREIGN KEY ("primary_category") REFERENCES "public"."categories"("key") ON DELETE RESTRICT;

ALTER TABLE "public"."umbrella_organizations"
  DROP CONSTRAINT IF EXISTS "umbrella_organizations_primary_category_check",
  ADD CONSTRAINT "umbrella_organizations_primary_category_fkey" FOREIGN KEY ("primary_category") REFERENCES "public"."categories"("key") ON DELETE RESTRICT;

ALTER TABLE "public"."community_ideas"
  ADD CONSTRAINT "community_ideas_category_fkey" FOREIGN KEY ("category") REFERENCES "public"."categories"("key") ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS "spaces_primary_category_idx" ON "public"."spaces" USING "btree" ("primary_category");
CREATE INDEX IF NOT EXISTS "initiatives_primary_category_idx" ON "public"."initiatives" USING "btree" ("primary_category");
CREATE INDEX IF NOT EXISTS "umbrella_organizations_primary_category_idx" ON "public"."umbrella_organizations" USING "btree" ("primary_category");
CREATE INDEX IF NOT EXISTS "community_ideas_category_idx" ON "public"."community_ideas" USING "btree" ("category");


-- Secondary categories after replacing one key with another: the replacement takes the old key's
-- place, then the list drops the primary category and duplicates, keeping first-seen order. This
-- matches what the submission form writes.
CREATE OR REPLACE FUNCTION "private"."replace_category_in_list"(
    "categories" "text"[],
    "old_key" "text",
    "new_key" "text",
    "primary_category" "text"
) RETURNS "text"[]
    LANGUAGE "sql" IMMUTABLE
    SET "search_path" TO ''
    AS $$
  select coalesce(pg_catalog.array_agg(category order by first_position), '{}'::text[])
  from (
    select category, pg_catalog.min(position) as first_position
    from pg_catalog.unnest(
      pg_catalog.array_replace(categories, old_key, new_key)
    ) with ordinality as entries(category, position)
    where category is distinct from primary_category
    group by category
  ) as deduplicated;
$$;

ALTER FUNCTION "private"."replace_category_in_list"("text"[], "text", "text", "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "private"."replace_category_in_list"("text"[], "text", "text", "text") FROM PUBLIC;


-- Deletes a category after moving everything that uses it to a replacement. Curators only.
-- Returns how many organizations and community ideas were moved.
CREATE OR REPLACE FUNCTION "public"."delete_category"("category_key" "text", "replacement_key" "text")
RETURNS TABLE("organizations_moved" integer, "ideas_moved" integer)
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  moved_spaces integer;
  moved_initiatives integer;
  moved_umbrellas integer;
  moved_ideas integer;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if category_key is null or replacement_key is null or category_key = replacement_key then
    raise exception 'Choose a different replacement category';
  end if;

  perform 1 from public.categories where key = category_key for update;

  if not found then
    raise exception 'Category not found';
  end if;

  perform 1 from public.categories where key = replacement_key;

  if not found then
    raise exception 'Replacement category not found';
  end if;

  update public.spaces
  set
    primary_category = case when primary_category = category_key then replacement_key else primary_category end,
    categories = private.replace_category_in_list(
      categories,
      category_key,
      replacement_key,
      case when primary_category = category_key then replacement_key else primary_category end
    )
  where primary_category = category_key or category_key = any (categories);
  get diagnostics moved_spaces = row_count;

  update public.initiatives
  set
    primary_category = case when primary_category = category_key then replacement_key else primary_category end,
    categories = private.replace_category_in_list(
      categories,
      category_key,
      replacement_key,
      case when primary_category = category_key then replacement_key else primary_category end
    )
  where primary_category = category_key or category_key = any (categories);
  get diagnostics moved_initiatives = row_count;

  update public.umbrella_organizations
  set
    primary_category = case when primary_category = category_key then replacement_key else primary_category end,
    categories = private.replace_category_in_list(
      categories,
      category_key,
      replacement_key,
      case when primary_category = category_key then replacement_key else primary_category end
    )
  where primary_category = category_key or category_key = any (categories);
  get diagnostics moved_umbrellas = row_count;

  update public.community_ideas
  set category = replacement_key
  where category = category_key;
  get diagnostics moved_ideas = row_count;

  delete from public.categories where key = category_key;

  return query select moved_spaces + moved_initiatives + moved_umbrellas, moved_ideas;
end;
$$;

ALTER FUNCTION "public"."delete_category"("category_key" "text", "replacement_key" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."delete_category"("category_key" "text", "replacement_key" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."delete_category"("category_key" "text", "replacement_key" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."delete_category"("category_key" "text", "replacement_key" "text") TO "service_role";


-- How many organizations (any status) and community ideas use each category. Curators only.
CREATE OR REPLACE FUNCTION "public"."category_usage_counts"()
RETURNS TABLE("category_key" "text", "organizations" integer, "ideas" integer)
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  return query
  with organization_categories as (
    select distinct entries.id, entries.category
    from (
      select spaces.id, pg_catalog.unnest(pg_catalog.array_append(spaces.categories, spaces.primary_category)) as category
      from public.spaces
      union all
      select initiatives.id, pg_catalog.unnest(pg_catalog.array_append(initiatives.categories, initiatives.primary_category))
      from public.initiatives
      union all
      select umbrella_organizations.id, pg_catalog.unnest(pg_catalog.array_append(umbrella_organizations.categories, umbrella_organizations.primary_category))
      from public.umbrella_organizations
    ) as entries
    where entries.category is not null
  )
  select
    categories.key,
    (select pg_catalog.count(*) from organization_categories where organization_categories.category = categories.key)::integer,
    (select pg_catalog.count(*) from public.community_ideas where community_ideas.category = categories.key)::integer
  from public.categories;
end;
$$;

ALTER FUNCTION "public"."category_usage_counts"() OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."category_usage_counts"() FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."category_usage_counts"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."category_usage_counts"() TO "service_role";
