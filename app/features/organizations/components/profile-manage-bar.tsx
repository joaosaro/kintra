import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export type ProfileManageBarProps = {
  isCurator: boolean;
  isOwner: boolean;
  organization: OrganizationDetail;
};

// Representatives come to the profile mainly to update it, so the edit entry
// point sits at the top of the page instead of inside the Actions menu.
export function ProfileManageBar({ isCurator, isOwner, organization }: ProfileManageBarProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  if (!isOwner && !isCurator) {
    return null;
  }

  return (
    <div className={styles.manageBar}>
      {isOwner ? (
        <span className={styles.manageBarStatus}>{t("You manage this profile")}</span>
      ) : null}
      <ButtonLink
        size="sm"
        to={localizedPath(`/organizations/${organization.slug}/edit`)}
        variant={isOwner ? "primary" : "secondary"}
      >
        <Icon name="pencil" />
        {isOwner ? t("Edit profile") : t("Edit as curator")}
      </ButtonLink>
      {organization.isUmbrella ? null : (
        <ButtonLink
          size="sm"
          to={localizedPath(`/organizations/${organization.slug}/representatives`)}
          variant="secondary"
        >
          {t("Representatives")}
        </ButtonLink>
      )}
    </div>
  );
}
