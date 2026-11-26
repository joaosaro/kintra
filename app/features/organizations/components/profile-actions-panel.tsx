import { useTranslation } from "react-i18next";
import { useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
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
    Boolean(organization.hasVerifiedOwner) && !isOwner && !organization.isUmbrella;

  return (
    <section className={styles.profileActionsPanel} aria-label={t("Profile sidebar")}>
      <div className={styles.profileActionGroup}>
        {canSave ? (
          isAuthenticated ? (
            <saveFetcher.Form method="post">
              <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
              <Button fullWidth type="submit" variant={optimisticSaved ? "primary" : "secondary"}>
                <Icon name="bookmark" />
                {optimisticSaved ? t("Saved") : t("Save")}
              </Button>
            </saveFetcher.Form>
          ) : (
            <ButtonLink fullWidth to={loginWithNext}>
              <Icon name="bookmark" />
              {t("Save")}
            </ButtonLink>
          )
        ) : null}
        <Button fullWidth type="button" onClick={handleShare}>
          <Icon name="share" />
          {shareStatus === "copied"
            ? t("Link copied")
            : shareStatus === "error"
              ? t("Could not copy link")
              : t("Share")}
        </Button>
      </div>
      <span className={styles.shareStatus} aria-live="polite">
        {shareStatus === "copied"
          ? t("Link copied")
          : shareStatus === "error"
            ? t("Could not copy link")
            : ""}
      </span>
      {organization.umbrella ? (
        <ButtonLink fullWidth to={localizedPath(`/organizations/${organization.umbrella.slug}`)}>
          <Icon name="users" />
          {t("Part of {{name}}", { name: organization.umbrella.name })}
        </ButtonLink>
      ) : null}
      <OrganizationActionsMenu
        isAuthenticated={isAuthenticated}
        isCurator={isCurator}
        isOwner={isOwner}
        organization={organization}
      />
      {canChallengeOwnership ? (
        <p className={styles.ownershipChallengeNote}>
          {isAuthenticated
            ? t(
                "If the wrong person manages this profile, use Actions to ask Kintrae to review it.",
              )
            : t(
                "Sign in if the wrong person manages this profile and you need Kintrae to review it.",
              )}
        </p>
      ) : null}
    </section>
  );
}
