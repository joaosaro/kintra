import { isCategoryIcon, isCategoryPalette } from "./presets";

import type { CategoryIcon, CategoryPalette } from "./presets";
import type { CategoryKey } from "./types";

export const categoryKeyPattern = /^[a-z][a-z0-9-]{1,39}$/;

export const categoryNameMaxLength = 60;

export type CategoryFormValues = {
  key: string;
  namePt: string;
  nameEn: string;
  icon: string;
  palette: string;
};

export type CategoryFormField = keyof CategoryFormValues;

export type CategoryFormErrors = Partial<Record<CategoryFormField, CategoryFormError>>;

export type CategoryFormError = "required" | "too_long" | "invalid" | "taken" | "used_as_tag";

export type ValidCategoryInput = {
  key: CategoryKey;
  namePt: string;
  nameEn: string;
  icon: CategoryIcon;
  palette: CategoryPalette;
};

/** Suggests a key from a name: lowercase ASCII words joined by hyphens. */
export function suggestCategoryKey(name: string) {
  const slug = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/^[0-9-]+/, "")
    .slice(0, 40)
    .replace(/-+$/, "");

  return slug;
}

export function categoryFormFromFormData(formData: FormData): CategoryFormValues {
  const text = (name: string) => String(formData.get(name) ?? "").trim();

  return {
    icon: text("icon"),
    key: text("key").toLowerCase(),
    nameEn: text("nameEn"),
    namePt: text("namePt"),
    palette: text("palette"),
  };
}

function validateName(value: string): CategoryFormError | undefined {
  if (!value) {
    return "required";
  }

  return value.length > categoryNameMaxLength ? "too_long" : undefined;
}

/**
 * Validates the create/edit form. `existingKeys` are the keys already in use; pass
 * `editingKey` when editing, since the key cannot change then.
 */
export function validateCategoryForm(
  values: CategoryFormValues,
  { editingKey, existingKeys }: { editingKey?: CategoryKey; existingKeys: ReadonlySet<string> },
): { errors: CategoryFormErrors } | { input: ValidCategoryInput } {
  const errors: CategoryFormErrors = {};
  const key = editingKey ?? values.key;

  if (!editingKey) {
    if (!key) {
      errors.key = "required";
    } else if (!categoryKeyPattern.test(key)) {
      errors.key = "invalid";
    } else if (existingKeys.has(key)) {
      errors.key = "taken";
    }
  }

  const namePtError = validateName(values.namePt);
  const nameEnError = validateName(values.nameEn);

  if (namePtError) {
    errors.namePt = namePtError;
  }

  if (nameEnError) {
    errors.nameEn = nameEnError;
  }

  if (!isCategoryIcon(values.icon)) {
    errors.icon = values.icon ? "invalid" : "required";
  }

  if (!isCategoryPalette(values.palette)) {
    errors.palette = values.palette ? "invalid" : "required";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    input: {
      icon: values.icon as CategoryIcon,
      key,
      nameEn: values.nameEn,
      namePt: values.namePt,
      palette: values.palette as CategoryPalette,
    },
  };
}

/** The replacement chosen when deleting a category, or null when it is missing or invalid. */
export function parseCategoryReplacement(
  value: unknown,
  { deletingKey, existingKeys }: { deletingKey: CategoryKey; existingKeys: ReadonlySet<string> },
): CategoryKey | null {
  const replacement = typeof value === "string" ? value.trim() : "";

  if (!replacement || replacement === deletingKey || !existingKeys.has(replacement)) {
    return null;
  }

  return replacement;
}
