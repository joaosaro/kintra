-- Follow-up to 20261112120000_curator_managed_categories.
--
-- Category creation and ordering move fully into the database: create_category() puts the new
-- category just before 'other' and move_category() swaps a category with its neighbour, both under
-- a table lock, so concurrent curators can't overwrite each other and the app never sends a whole
-- order. Curators can no longer write categories or positions directly; only names, icon and
-- palette. Positions become unique.
--
-- Safe to run on a database that has either earlier version of 20261112120000.

-- Replaced by create_category (5 arguments) and move_category.
DROP FUNCTION IF EXISTS "public"."create_category"("text", "text", "text", "text", "text", "text"[]);
DROP FUNCTION IF EXISTS "public"."reorder_categories"("text"[]);
DROP FUNCTION IF EXISTS "private"."apply_category_order"("text"[]);

-- Writes go through the functions below, not the table.
DROP POLICY IF EXISTS "categories_insert_curator" ON "public"."categories";
REVOKE INSERT ON TABLE "public"."categories" FROM "authenticated";
REVOKE UPDATE ("position") ON TABLE "public"."categories" FROM "authenticated";

-- Unique positions, so the order is never ambiguous. Renumbered first in case of ties.
UPDATE "public"."categories"
SET "position" = ordered."rank" * 10
FROM (
  SELECT "key", pg_catalog.row_number() OVER (ORDER BY "position", "key") AS "rank"
  FROM "public"."categories"
) AS ordered
WHERE "categories"."key" = ordered."key"
  AND "categories"."position" IS DISTINCT FROM (ordered."rank" * 10)::integer;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_constraint WHERE conname = 'categories_position_key') THEN
    -- Deferred so a single statement can shift or swap positions.
    ALTER TABLE "public"."categories"
      ADD CONSTRAINT "categories_position_key" UNIQUE ("position") DEFERRABLE INITIALLY DEFERRED;
  END IF;
END
$$;

-- The unique constraint has its own index.
DROP INDEX IF EXISTS "public"."categories_position_idx";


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

  -- The app falls back to 'other' whenever a submission or idea has no managed category.
  if category_key = 'other' then
    raise exception 'The fallback category cannot be deleted';
  end if;

  -- Same table lock as create and reorder: serializes category changes, so two crossed deletes
  -- can neither deadlock nor remove each other's replacement mid-move.
  lock table public.categories in share row exclusive mode;

  -- The row lock also makes concurrent writes that reference this key (FK checks) wait, so nothing
  -- new can point at it while everything moves to the replacement.
  perform 1 from public.categories where key = category_key for update;

  if not found then
    raise exception 'Category not found' using hint = 'category_missing';
  end if;

  perform 1 from public.categories where key = replacement_key;

  if not found then
    raise exception 'Replacement category not found' using hint = 'replacement_missing';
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



-- Creates a category just before 'other' (or last). Curators only. The order is worked out here,
-- under the table lock, so concurrent creates and moves can't overwrite each other.
-- Errors carry a hint the app maps to form errors: 'taken' when the key exists, 'used_as_tag' when
-- organizations already use the key as a free-text tag (it would silently become managed, and be
-- rewritten if the category were deleted later).
CREATE OR REPLACE FUNCTION "public"."create_category"(
    "category_key" "text",
    "name_pt" "text",
    "name_en" "text",
    "icon" "text",
    "palette" "text"
) RETURNS void
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  new_position integer;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  lock table public.categories in share row exclusive mode;

  if exists (select 1 from public.categories where key = category_key) then
    raise exception 'Category key is already taken' using hint = 'taken';
  end if;

  -- Exact match, like the app and delete_category: only an identical tag would become managed.
  if exists (select 1 from public.spaces where category_key = any (spaces.categories))
    or exists (select 1 from public.initiatives where category_key = any (initiatives.categories))
    or exists (
      select 1 from public.umbrella_organizations
      where category_key = any (umbrella_organizations.categories)
    )
  then
    raise exception 'Category key is already used as a tag' using hint = 'used_as_tag';
  end if;

  -- Take 'other''s slot, moving it and anything after it down one step, or go last. Positions are
  -- unique (categories_position_key), so this lands just before 'other'. Two statements,
  -- so one create bumps the directory version twice at most.
  select coalesce(
    (select position from public.categories where key = 'other'),
    (select pg_catalog.max(position) + 10 from public.categories),
    10
  ) into new_position;

  update public.categories set position = position + 10 where position >= new_position;

  insert into public.categories (key, name_pt, name_en, icon, palette, position)
  values (category_key, name_pt, name_en, icon, palette, new_position);
end;
$$;

ALTER FUNCTION "public"."create_category"("text", "text", "text", "text", "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."create_category"("text", "text", "text", "text", "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."create_category"("text", "text", "text", "text", "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."create_category"("text", "text", "text", "text", "text") TO "service_role";


-- Swaps a category with its neighbour above ('up') or below ('down') in the current order and
-- renumbers the list in one statement. Curators only. Returns 'moved', 'unchanged' (already at
-- that end) or 'missing' (the category no longer exists).
CREATE OR REPLACE FUNCTION "public"."move_category"("category_key" "text", "direction" "text")
RETURNS text
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  step integer;
  current_rank integer;
  total integer;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if direction = 'up' then
    step := -1;
  elsif direction = 'down' then
    step := 1;
  else
    raise exception 'Direction must be up or down';
  end if;

  lock table public.categories in share row exclusive mode;

  select ordered.rank, ordered.total into current_rank, total
  from (
    select key,
      pg_catalog.row_number() over (order by position) as rank,
      pg_catalog.count(*) over () as total
    from public.categories
  ) as ordered
  where ordered.key = category_key;

  if current_rank is null then
    return 'missing';
  end if;

  if current_rank + step < 1 or current_rank + step > total then
    return 'unchanged';
  end if;

  update public.categories
  set position = ordered.new_rank * 10
  from (
    select key,
      case
        when rank = current_rank then current_rank + step
        when rank = current_rank + step then current_rank
        else rank
      end as new_rank
    from (
      select key, pg_catalog.row_number() over (order by position) as rank
      from public.categories
    ) as ranked
  ) as ordered
  where categories.key = ordered.key
    and categories.position is distinct from (ordered.new_rank * 10)::integer;

  return 'moved';
end;
$$;

ALTER FUNCTION "public"."move_category"("text", "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."move_category"("text", "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."move_category"("text", "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."move_category"("text", "text") TO "service_role";


NOTIFY pgrst, 'reload schema';
