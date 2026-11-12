import { fallbackCategoryKey } from "./catalog";
import {
  getCategory,
  createCategory,
  deleteCategory,
  getCategoryUsage,
  listCategories,
  listCategoryKeys,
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
    return { ok: false as const, reason: "bad_request" as const };
  }

  // The database swaps with the current neighbour under a lock.
  const result = await moveCategory(supabase, key, intent === "move-up" ? "up" : "down");

  return result === "missing"
    ? { ok: false as const, reason: "missing" as const }
    : { moved: result === "moved", ok: true as const };
}

export type CategoryFormResult =
  | { kind: "saved"; key: CategoryKey }
  | { kind: "invalid"; errors: CategoryFormErrors; values: CategoryFormValues };

/** Editing can also find the category gone: someone deleted it while the form was open. */
export type CategoryEditResult = CategoryFormResult | { kind: "deleted" };

export async function createCategoryFromForm(
  supabase: SupabaseClient,
  formData: FormData,
): Promise<CategoryFormResult> {
  const values = categoryFormFromFormData(formData);
  const result = validateCategoryForm(values);

  if ("errors" in result) {
    // Report a taken key alongside the other errors, so the curator fixes everything at once.
    // When the form is valid, the database checks this under the same lock as the insert.
    const keyTaken = !result.errors.key && (await getCategory(supabase, values.key)) !== null;

    return {
      errors: keyTaken ? { ...result.errors, key: "taken" } : result.errors,
      kind: "invalid",
      values,
    };
  }

  const created = await createCategory(supabase, result.input);

  return created.ok
    ? { key: result.input.key, kind: "saved" }
    : { errors: { key: created.reason }, kind: "invalid", values };
}

/** Updates `editingKey`, reporting "deleted" when the category no longer exists. */
export async function updateCategoryFromForm(
  supabase: SupabaseClient,
  formData: FormData,
  editingKey: CategoryKey,
): Promise<CategoryEditResult> {
  const values = categoryFormFromFormData(formData);
  const result = validateCategoryForm(values, { editingKey });

  if ("errors" in result) {
    // An invalid form re-renders the edit page, which can't load a deleted category.
    return (await getCategory(supabase, editingKey)) !== null
      ? { errors: result.errors, kind: "invalid", values }
      : { kind: "deleted" };
  }

  if (!(await updateCategory(supabase, result.input))) {
    return { kind: "deleted" };
  }

  return { key: result.input.key, kind: "saved" };
}

/** Whether a category can be deleted; "other" is the fallback the app writes, so it stays. */
export function isDeletableCategory(key: CategoryKey) {
  return key !== fallbackCategoryKey;
}

/** The category being deleted, its usage, and the categories it can move to. */
export async function loadCategoryDeletion(supabase: SupabaseClient, key: CategoryKey) {
  if (!isDeletableCategory(key)) {
    return null;
  }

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
  /** Someone else deleted it first. */
  | { kind: "already_deleted" }
  | { kind: "not_found" };

export async function deleteCategoryWithReplacement(
  supabase: SupabaseClient,
  key: CategoryKey,
  formData: FormData,
): Promise<CategoryDeletionResult> {
  const existingKeys = await listCategoryKeys(supabase);

  if (!isDeletableCategory(key)) {
    return { kind: "not_found" };
  }

  if (!existingKeys.has(key)) {
    return { kind: "already_deleted" };
  }

  const replacement = parseCategoryReplacement(formData.get("replacement"), {
    deletingKey: key,
    existingKeys,
  });

  if (!replacement || formData.get("confirm") !== "yes") {
    return { kind: "missing_replacement" };
  }

  const moved = await deleteCategory(supabase, key, replacement);

  if (moved === "category_missing") {
    return { kind: "already_deleted" };
  }

  // The replacement was deleted after the form loaded; ask for another.
  if (moved === "replacement_missing") {
    return { kind: "missing_replacement" };
  }

  return { kind: "deleted", moved };
}
