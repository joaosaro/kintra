import {
  categoryRecordFromRow,
  orderAfterInsert,
  orderAfterMove,
  positionsForOrder,
  sortCategoryRecords,
} from "./catalog";

import type { CategoryKey, CategoryRecord, CategoryUsage } from "./types";
import type { ValidCategoryInput } from "./validation";
import type { SupabaseClient } from "@supabase/supabase-js";

const categoryColumns = "key, name_pt, name_en, icon, palette, position";

/** Every category in curator order. Readable by anyone. */
export async function listCategories(supabase: SupabaseClient): Promise<CategoryRecord[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(categoryColumns)
    .order("position")
    .order("key");

  if (error) {
    throw new Error("Unable to load categories.", { cause: error });
  }

  return sortCategoryRecords((data ?? []).map(categoryRecordFromRow));
}

export async function listCategoryKeys(supabase: SupabaseClient): Promise<Set<CategoryKey>> {
  const records = await listCategories(supabase);

  return new Set(records.map((record) => record.key));
}

/** How many organizations and community ideas use each category. Curators only. */
export async function getCategoryUsage(
  supabase: SupabaseClient,
): Promise<Map<CategoryKey, CategoryUsage>> {
  const { data, error } = await supabase.rpc("category_usage_counts");

  if (error) {
    throw new Error("Unable to count category usage.", { cause: error });
  }

  return new Map(
    ((data ?? []) as Array<{ category_key: string; ideas: number; organizations: number }>).map(
      (row) => [row.category_key, { ideas: row.ideas, organizations: row.organizations }],
    ),
  );
}

export async function createCategory(
  supabase: SupabaseClient,
  input: ValidCategoryInput,
  existing: readonly CategoryRecord[],
) {
  const positions = positionsForOrder(orderAfterInsert(existing, input.key));
  const { error } = await supabase.from("categories").insert({
    icon: input.icon,
    key: input.key,
    name_en: input.nameEn,
    name_pt: input.namePt,
    palette: input.palette,
    position: positions.get(input.key),
  });

  if (error) {
    throw new Error("Unable to create category.", { cause: error });
  }

  await applyPositions(supabase, existing, positions);
}

export async function updateCategory(supabase: SupabaseClient, input: ValidCategoryInput) {
  const { error } = await supabase
    .from("categories")
    .update({
      icon: input.icon,
      name_en: input.nameEn,
      name_pt: input.namePt,
      palette: input.palette,
    })
    .eq("key", input.key);

  if (error) {
    throw new Error("Unable to update category.", { cause: error });
  }
}

/** Writes only the positions that changed. */
async function applyPositions(
  supabase: SupabaseClient,
  records: readonly CategoryRecord[],
  positions: ReadonlyMap<CategoryKey, number>,
) {
  for (const record of records) {
    const position = positions.get(record.key);

    if (position === undefined || position === record.position) {
      continue;
    }

    const { error } = await supabase.from("categories").update({ position }).eq("key", record.key);

    if (error) {
      throw new Error("Unable to reorder categories.", { cause: error });
    }
  }
}

/** Moves a category one step up or down and renumbers the list. */
export async function moveCategory(
  supabase: SupabaseClient,
  records: readonly CategoryRecord[],
  key: CategoryKey,
  direction: "up" | "down",
) {
  const order = orderAfterMove(records, key, direction);

  if (order) {
    await applyPositions(supabase, records, positionsForOrder(order));
  }
}

/** Moves every organization and idea to `replacement`, then deletes the category. */
export async function deleteCategory(
  supabase: SupabaseClient,
  key: CategoryKey,
  replacement: CategoryKey,
): Promise<CategoryUsage> {
  const { data, error } = await supabase.rpc("delete_category", {
    category_key: key,
    replacement_key: replacement,
  });

  if (error) {
    throw new Error("Unable to delete category.", { cause: error });
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | { ideas_moved: number; organizations_moved: number }
    | undefined;

  return { ideas: row?.ideas_moved ?? 0, organizations: row?.organizations_moved ?? 0 };
}
