import type { TFunction } from "i18next";
import type { CategoryFormError, CategoryFormField } from "~/lib/categories/validation";

/** User-facing message for a category form validation error. */
export function categoryFormErrorMessage(
  field: CategoryFormField,
  error: CategoryFormError | undefined,
  t: TFunction,
) {
  if (!error) {
    return undefined;
  }

  if (field === "key") {
    if (error === "taken") {
      return t("Another category already uses this key.");
    }

    if (error === "used_as_tag") {
      return t(
        "Some communities already use this word as a free-text tag. Choose a different key.",
      );
    }

    if (error === "invalid") {
      return t("Use 2–40 lowercase letters, numbers or hyphens, starting with a letter.");
    }
  }

  if (field === "icon") {
    return t("Choose an icon.");
  }

  if (field === "palette") {
    return t("Choose a colour.");
  }

  if (error === "too_long") {
    return t("Use up to 60 characters.");
  }

  return t("This field is required.");
}
