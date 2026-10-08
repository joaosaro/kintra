import { useTranslation } from "react-i18next";

import type { ProfileCompletionItemId } from "~/lib/organizations/profile-completion";

export function useProfileCompletionCopy() {
  const { t } = useTranslation();
  const labels: Record<ProfileCompletionItemId, string> = {
    contact: t("Add an email or website"),
    description: t("Add a description"),
    entranceCriteria: t("Add the entrance criteria"),
    howToJoin: t("Explain how to join"),
    location: t("Add the city"),
    logo: t("Add a logo"),
    photos: t("Add two photos"),
    publicPosition: t("Add the political alignment disclosure"),
    religiousAffiliation: t("Add the religious affiliation disclosure"),
  };

  return {
    label: (id: ProfileCompletionItemId) => labels[id],
  };
}
