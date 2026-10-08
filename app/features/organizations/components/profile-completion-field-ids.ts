import type { ProfileCompletionItemId } from "~/lib/organizations/profile-completion";

export const profileCompletionFieldIds: Partial<Record<ProfileCompletionItemId, string>> = {
  category: "profile-field-category",
  contact: "profile-field-contact",
  description: "profile-field-description",
  entranceCriteria: "profile-field-entrance-criteria",
  location: "profile-field-city",
  logo: "profile-field-logo",
};
