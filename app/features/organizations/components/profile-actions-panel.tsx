import { useTranslation } from "react-i18next";
import { useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import { OrganizationActionsMenu } from "./organization-actions-menu";
import * as styles from "./organization-profile.css";

import type { ProfileActionsPanelProps } from "./organization-profile.types";

export function ProfileActionsPanel({
  handleShare,
  isAuthenticated,
  isCurator,
  isOwner,
  isSaved,
  organization,
  shareStatus,
}: ProfileActionsPanelProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const canSave = organization.organizationType !== "umbrella_organization";
  const loginWithNext = `${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`;
  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const pendingSaveIntent = saveFetcher.formData?.get("intent");
  const optimisticSaved = pendingSaveIntent
    ? pendingSaveIntent === "save"
    : (saveFetcher.data?.isSaved ?? isSaved);
  const canChallengeOwnership =
    Boolean(organization.ownerUserId) && !isOwner && !organization.isUmbrella;

  return (
    <section className={styles.profileActionsPanel} aria-label={t("Profile sidebar")}>
      <div className={styles.profileActionGroup}>
        {canSave ? (
          isAuthenticated ? (
            <saveFetcher.Form method="post">
              <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
              <button type="submit" className={optimisticSaved ? styles.savedActive : undefined}>
                <Icon name="bookmark" />
                {optimisticSaved ? t("Saved") : t("Save")}
              </button>
            </saveFetcher.Form>
          ) : (
            <a href={loginWithNext}>
              <Icon name="bookmark" />
              {t("Save")}
            </a>
          )
        ) : null}
        <button type="button" onClick={handleShare}>
          <Icon name="share" />
          {shareStatus === "copied"
            ? t("Link copied")
            : shareStatus === "error"
              ? t("Could not copy link")
              : t("Share")}
        </button>
      </div>
      <span className={styles.shareStatus} aria-live="polite">
        {shareStatus === "copied"
          ? t("Link copied")
          : shareStatus === "error"
            ? t("Could not copy link")
            : ""}
      </span>
      <OrganizationActionsMenu
        isAuthenticated={isAuthenticated}
        isCurator={isCurator}
        isOwner={isOwner}
        organization={organization}
      />
      {canChallengeOwnership ? (
        <p className={styles.ownershipChallengeNote}>
          {isAuthenticated
            ? t("If this ownership looks wrong, use Actions to ask Kintrae to review it.")
            : t("Sign in if this ownership looks wrong and you need Kintrae to review it.")}
        </p>
      ) : null}
    </section>
  );
}
