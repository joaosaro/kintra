import { createSupabasePublicClient } from "~/lib/supabase.server";

import { categoryRecordFromRow } from "./catalog";

import type { CategoryKey, CategoryRecord, CategoryUsage } from "./types";
import type { ValidCategoryInput } from "./validation";
import type { SupabaseClient } from "@supabase/supabase-js";

const categoryColumns = "key, name_pt, name_en, icon, palette, position";

/** Every category in curator order. Readable by anyone. */
export async function listCategories(supabase: SupabaseClient): Promise<CategoryRecord[]> {
  const { data, error } = await supabase
    .from("categories")
    .select(categoryColumns)
    .order("position");

  if (error) {
    throw new Error("Unable to load categories.", { cause: error });
  }

  return (data ?? []).map(categoryRecordFromRow);
}

/** One category by key, or null. */
export async function getCategory(
  supabase: SupabaseClient,
  key: CategoryKey,
): Promise<CategoryRecord | null> {
  const { data, error } = await supabase
    .from("categories")
    .select(categoryColumns)
    .eq("key", key)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load category.", { cause: error });
  }

  return data ? categoryRecordFromRow(data) : null;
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
const publicCategoriesRetryMs = 10_000;
let publicCategoriesCache: { expiresAt: number; records: CategoryRecord[] } | null = null;
let publicCategoriesRequest: Promise<CategoryRecord[]> | null = null;
// Bumped on every invalidation, so a read that started before a change can't cache its old list.
let publicCategoriesGeneration = 0;

export function invalidatePublicCategories() {
  publicCategoriesGeneration += 1;
  publicCategoriesRequest = null;

  // Expire rather than drop, so the list stays available as the fallback if the next read fails.
  if (publicCategoriesCache) {
    publicCategoriesCache = { ...publicCategoriesCache, expiresAt: 0 };
  }
}

/**
 * Every category, read without a session and cached briefly. When the read fails, the last list
 * that loaded is returned instead; it throws only when nothing has loaded yet.
 */
export async function loadPublicCategories(): Promise<CategoryRecord[]> {
  if (publicCategoriesCache && publicCategoriesCache.expiresAt > Date.now()) {
    return publicCategoriesCache.records;
  }

  if (publicCategoriesRequest) {
    return publicCategoriesRequest;
  }

  const generation = publicCategoriesGeneration;
  const request = listCategories(createSupabasePublicClient())
    .then((records) => {
      if (generation === publicCategoriesGeneration) {
        publicCategoriesCache = { expiresAt: Date.now() + publicCategoriesTtlMs, records };
      }

      return records;
    })
    .catch((error: unknown) => {
      if (publicCategoriesCache) {
        console.error("Unable to refresh categories; using the last loaded list.", error);

        // Back off briefly so an outage doesn't cost one failing query per request, but only if
        // nothing changed meanwhile: an invalidated list may serve as a fallback, never be re-armed.
        if (generation === publicCategoriesGeneration) {
          publicCategoriesCache = {
            expiresAt: Date.now() + publicCategoriesRetryMs,
            records: publicCategoriesCache.records,
          };
        }

        return publicCategoriesCache.records;
      }

      throw error;
    })
    .finally(() => {
      if (publicCategoriesRequest === request) {
        publicCategoriesRequest = null;
      }
    });

  publicCategoriesRequest = request;

  return request;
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

export type CreateCategoryResult =
  | { ok: true }
  /** taken: the key exists. used_as_tag: organizations use the key as a free-text tag. */
  | { ok: false; reason: "taken" | "used_as_tag" };

/** Inserts the category just before "other"; the database works out the order under a lock. */
export async function createCategory(
  supabase: SupabaseClient,
  input: ValidCategoryInput,
): Promise<CreateCategoryResult> {
  const { error } = await supabase.rpc("create_category", {
    category_key: input.key,
    icon: input.icon,
    name_en: input.nameEn,
    name_pt: input.namePt,
    palette: input.palette,
  });

  if (error?.hint === "taken" || error?.hint === "used_as_tag") {
    return { ok: false, reason: error.hint };
  }

  if (error) {
    throw new Error("Unable to create category.", { cause: error });
  }

  invalidatePublicCategories();

  return { ok: true };
}

/** Saves names, icon and palette. Returns false when the category no longer exists. */
export async function updateCategory(
  supabase: SupabaseClient,
  input: ValidCategoryInput,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("categories")
    .update({
      icon: input.icon,
      name_en: input.nameEn,
      name_pt: input.namePt,
      palette: input.palette,
    })
    .eq("key", input.key)
    .select("key");

  if (error) {
    throw new Error("Unable to update category.", { cause: error });
  }

  if (!data?.length) {
    return false;
  }

  invalidatePublicCategories();

  return true;
}

export type MoveCategoryResult = "moved" | "unchanged" | "missing";

/**
 * Swaps a category with its neighbour in the current order: "unchanged" when it is already at that
 * end, "missing" when it no longer exists.
 */
export async function moveCategory(
  supabase: SupabaseClient,
  key: CategoryKey,
  direction: "up" | "down",
): Promise<MoveCategoryResult> {
  const { data, error } = await supabase.rpc("move_category", {
    category_key: key,
    direction,
  });

  if (error) {
    throw new Error("Unable to reorder categories.", { cause: error });
  }

  if (data === "moved") {
    invalidatePublicCategories();
  }

  return data === "moved" || data === "missing" ? data : "unchanged";
}

/** Moves every organization and idea to `replacement`, then deletes the category. */
export async function deleteCategory(
  supabase: SupabaseClient,
  key: CategoryKey,
  replacement: CategoryKey,
): Promise<CategoryUsage | "category_missing" | "replacement_missing"> {
  const { data, error } = await supabase.rpc("delete_category", {
    category_key: key,
    replacement_key: replacement,
  });

  if (error?.hint === "category_missing" || error?.hint === "replacement_missing") {
    return error.hint;
  }

  if (error) {
    throw new Error("Unable to delete category.", { cause: error });
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | { ideas_moved: number; organizations_moved: number }
    | undefined;

  invalidatePublicCategories();

  return { ideas: row?.ideas_moved ?? 0, organizations: row?.organizations_moved ?? 0 };
}
