import type { ProfileCompletionItemId } from "~/lib/organizations/profile-completion";

export const profileCompletionFieldIds: Partial<Record<ProfileCompletionItemId, string>> = {
  contact: "profile-field-contact",
  description: "profile-field-description",
  entranceCriteria: "profile-field-entrance-criteria",
  howToJoin: "profile-field-how-to-join",
  location: "profile-field-city",
  logo: "profile-field-logo",
  photos: "profile-field-photos",
  publicPosition: "profile-field-public-position",
  religiousAffiliation: "profile-field-religious-affiliation",
};
