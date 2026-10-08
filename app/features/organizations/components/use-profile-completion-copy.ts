import { useTranslation } from "react-i18next";

import type { ProfileCompletionItemId } from "~/lib/organizations/profile-completion";

export function useProfileCompletionCopy() {
  const { t } = useTranslation();
  const labels: Record<ProfileCompletionItemId, string> = {
    category: t("Choose a category"),
    contact: t("Add an email or website"),
    description: t("Add a description"),
    entranceCriteria: t("Explain how to join"),
    location: t("Add the city"),
    logo: t("Add a logo"),
  };

  return {
    label: (id: ProfileCompletionItemId) => labels[id],
  };
}
