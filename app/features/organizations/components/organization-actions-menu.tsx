import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export type OrganizationActionsMenuProps = {
  isAuthenticated: boolean;
  isCurator: boolean;
  isOwner: boolean;
  organization: OrganizationDetail;
};

export function OrganizationActionsMenu({
  isAuthenticated,
  isCurator,
  isOwner,
  organization,
}: OrganizationActionsMenuProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const canEditProfile = isOwner || isCurator;
  const canClaim = !organization.hasVerifiedOwner && !organization.isUmbrella;
  const canChallengeOwnership =
    Boolean(organization.hasVerifiedOwner) && !isOwner && !organization.isUmbrella;

  if (!isAuthenticated) {
    return null;
  }

  return (
    <details className={styles.actionsMenu}>
      <summary aria-label={t("Organization actions")} className={styles.actionsMenuTrigger}>
        <Icon name="more-horizontal" />
        <span>{t("Actions")}</span>
      </summary>
      <div className={styles.actionsMenuPanel}>
        {canEditProfile ? (
          <Link to={localizedPath(`/organizations/${organization.slug}/edit`)}>
            {isOwner ? t("Edit profile") : t("Edit as curator")}
          </Link>
        ) : null}
        {canEditProfile && !organization.isUmbrella ? (
          <Link to={localizedPath(`/organizations/${organization.slug}/representatives`)}>
            {t("Representatives")}
          </Link>
        ) : null}
        {canClaim ? (
          <Link to={localizedPath(`/organizations/${organization.slug}/claim`)}>
            {t("Claim this profile")}
          </Link>
        ) : null}
        {canChallengeOwnership ? (
          <Link to={localizedPath(`/organizations/${organization.slug}/claim`)}>
            {t("Challenge management")}
          </Link>
        ) : null}
        <Link to={localizedPath("/profile/organizations")}>{t("My organizations")}</Link>
      </div>
    </details>
  );
}
