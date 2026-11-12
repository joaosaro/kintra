import {
  createCategory,
  deleteCategory,
  getCategoryUsage,
  listCategories,
  moveCategory,
  updateCategory,
} from "./categories.server";
import {
  categoryFormFromFormData,
  parseCategoryReplacement,
  validateCategoryForm,
} from "./validation";

import type { CategoryKey, CategoryRecord, CategoryUsage } from "./types";
import type { CategoryFormErrors, CategoryFormValues } from "./validation";
import type { SupabaseClient } from "@supabase/supabase-js";

export type CategoryListRow = CategoryRecord & { usage: CategoryUsage };

const noUsage: CategoryUsage = { ideas: 0, organizations: 0 };

/** Curator list: every category with how many organizations and ideas use it. */
export async function loadCategoryList(supabase: SupabaseClient): Promise<CategoryListRow[]> {
  const [records, usage] = await Promise.all([
    listCategories(supabase),
    getCategoryUsage(supabase),
  ]);

  return records.map((record) => ({ ...record, usage: usage.get(record.key) ?? noUsage }));
}

/** Reorder intents posted from the list page. */
export async function handleCategoryListAction(supabase: SupabaseClient, formData: FormData) {
  const intent = String(formData.get("intent") ?? "");
  const key = String(formData.get("key") ?? "");

  if (intent !== "move-up" && intent !== "move-down") {
    return { ok: false as const };
  }

  const records = await listCategories(supabase);

  await moveCategory(supabase, records, key, intent === "move-up" ? "up" : "down");

  return { ok: true as const };
}

export type CategoryFormResult =
  | { kind: "saved"; key: CategoryKey }
  | { kind: "invalid"; errors: CategoryFormErrors; values: CategoryFormValues };

/** Creates a category, or updates `editingKey` when given. */
export async function saveCategoryForm(
  supabase: SupabaseClient,
  formData: FormData,
  editingKey?: CategoryKey,
): Promise<CategoryFormResult> {
  const records = await listCategories(supabase);
  const values = categoryFormFromFormData(formData);
  const result = validateCategoryForm(values, {
    editingKey,
    existingKeys: new Set(records.map((record) => record.key)),
  });

  if ("errors" in result) {
    return { errors: result.errors, kind: "invalid", values };
  }

  if (editingKey) {
    await updateCategory(supabase, result.input);
  } else {
    await createCategory(supabase, result.input, records);
  }

  return { key: result.input.key, kind: "saved" };
}

/** The category being deleted, its usage, and the categories it can move to. */
export async function loadCategoryDeletion(supabase: SupabaseClient, key: CategoryKey) {
  const rows = await loadCategoryList(supabase);
  const category = rows.find((row) => row.key === key);

  if (!category) {
    return null;
  }

  return { category, replacements: rows.filter((row) => row.key !== key) };
}

export type CategoryDeletionResult =
  | { kind: "deleted"; moved: CategoryUsage }
  | { kind: "missing_replacement" }
  | { kind: "not_found" };

export async function deleteCategoryWithReplacement(
  supabase: SupabaseClient,
  key: CategoryKey,
  formData: FormData,
): Promise<CategoryDeletionResult> {
  const records = await listCategories(supabase);
  const existingKeys = new Set(records.map((record) => record.key));

  if (!existingKeys.has(key)) {
    return { kind: "not_found" };
  }

  const replacement = parseCategoryReplacement(formData.get("replacement"), {
    deletingKey: key,
    existingKeys,
  });

  if (!replacement || formData.get("confirm") !== "yes") {
    return { kind: "missing_replacement" };
  }

  return { kind: "deleted", moved: await deleteCategory(supabase, key, replacement) };
}
