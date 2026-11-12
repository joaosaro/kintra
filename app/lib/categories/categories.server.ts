import { createSupabasePublicClient } from "~/lib/supabase.server";

import {
  categoryRecordFromRow,
  orderAfterInsert,
  orderAfterMove,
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

export function categoryKeySet(records: readonly CategoryRecord[]): Set<CategoryKey> {
  return new Set(records.map((record) => record.key));
}

export async function listCategoryKeys(supabase: SupabaseClient): Promise<Set<CategoryKey>> {
  return categoryKeySet(await listCategories(supabase));
}

// Categories change rarely but every page needs them, so public reads are cached per server
// instance for a short time. Mutations on this instance clear the cache straight away; other
// instances pick changes up within the TTL.
const publicCategoriesTtlMs = 60_000;
let publicCategoriesCache: { expiresAt: number; records: CategoryRecord[] } | null = null;
let publicCategoriesRequest: Promise<CategoryRecord[]> | null = null;

export function invalidatePublicCategories() {
  publicCategoriesCache = null;
}

/**
 * Every category, read without a session and cached briefly. When the read fails, the last list
 * that loaded is returned instead; it throws only when nothing has loaded yet.
 */
export async function loadPublicCategories(): Promise<CategoryRecord[]> {
  if (publicCategoriesCache && publicCategoriesCache.expiresAt > Date.now()) {
    return publicCategoriesCache.records;
  }

  publicCategoriesRequest ??= listCategories(createSupabasePublicClient())
    .then((records) => {
      publicCategoriesCache = { expiresAt: Date.now() + publicCategoriesTtlMs, records };

      return records;
    })
    .catch((error: unknown) => {
      if (publicCategoriesCache) {
        console.error("Unable to refresh categories; using the last loaded list.", error);

        return publicCategoriesCache.records;
      }

      throw error;
    })
    .finally(() => {
      publicCategoriesRequest = null;
    });

  return publicCategoriesRequest;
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

export class CategoryKeyUsedAsTagError extends Error {
  constructor(key: CategoryKey) {
    super(`Category key "${key}" is already used as a free-text tag.`);
    this.name = "CategoryKeyUsedAsTagError";
  }
}

/** Inserts the category just before "other" and renumbers the list, in one transaction. */
export async function createCategory(
  supabase: SupabaseClient,
  input: ValidCategoryInput,
  existing: readonly CategoryRecord[],
) {
  const { error } = await supabase.rpc("create_category", {
    category_key: input.key,
    icon: input.icon,
    name_en: input.nameEn,
    name_pt: input.namePt,
    ordered_keys: orderAfterInsert(existing, input.key),
    palette: input.palette,
  });

  if (error?.hint === "used_as_tag") {
    throw new CategoryKeyUsedAsTagError(input.key);
  }

  if (error) {
    throw new Error("Unable to create category.", { cause: error });
  }

  invalidatePublicCategories();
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

  invalidatePublicCategories();
}

/** Moves a category one step up or down; the whole list is renumbered in one statement. */
export async function moveCategory(
  supabase: SupabaseClient,
  records: readonly CategoryRecord[],
  key: CategoryKey,
  direction: "up" | "down",
) {
  const order = orderAfterMove(records, key, direction);

  if (!order) {
    return;
  }

  const { error } = await supabase.rpc("reorder_categories", { ordered_keys: order });

  if (error) {
    throw new Error("Unable to reorder categories.", { cause: error });
  }

  invalidatePublicCategories();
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

  invalidatePublicCategories();

  return { ideas: row?.ideas_moved ?? 0, organizations: row?.organizations_moved ?? 0 };
}
