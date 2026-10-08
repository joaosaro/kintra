import type { OrganizationDetail } from "./types";

const howToJoinOptionId = "support-text";

/** The free-text "How to join" is stored as a single support option. */
export function howToJoinFromSupportOptions(options: unknown) {
  if (!Array.isArray(options) || options.length !== 1) {
    return null;
  }

  const [option] = options as Array<{ description?: unknown; id?: unknown }>;

  if (option?.id !== howToJoinOptionId || typeof option.description !== "string") {
    return null;
  }

  return option.description.trim() || null;
}

export function supportOptionsFromHowToJoin(text: string): OrganizationDetail["supportOptions"] {
  return [{ id: howToJoinOptionId, title: "How to join", description: text, category: "other" }];
}
