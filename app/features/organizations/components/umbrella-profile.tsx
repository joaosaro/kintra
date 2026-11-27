import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { TextLink } from "~/components/ui/text-link";
import { useShareOrganization } from "~/features/organizations/hooks/use-share-organization";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AboutSection } from "./about-section";
import { OrganizationActionsMenu } from "./organization-actions-menu";
import { ProfileManageBar } from "./profile-manage-bar";
import * as styles from "./umbrella-profile.css";
import { UmbrellaSpacesBrowser } from "./umbrella-spaces-browser";

import type { OrganizationDetail } from "~/lib/organizations/types";

type UmbrellaProfileProps = {
  areaLabel: string;
  isAuthenticated: boolean;
  isCurator: boolean;
  isOwner: boolean;
  organization: OrganizationDetail;
};

/** An umbrella's page: a short introduction over a list and map of its spaces. */
export function UmbrellaProfile({
  areaLabel,
  isAuthenticated,
  isCurator,
  isOwner,
  organization,
}: UmbrellaProfileProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const categories = useCategories();
  const category = categories.get(organization.primaryCategory);
  const { handleShare, shareStatus } = useShareOrganization(organization);
  const description = organization.description === "-" ? "" : organization.description;

  return (
    <main className={styles.page}>
      <SiteHeader />
      <header className={styles.intro}>
        <div className={styles.topBar}>
          <Link className={styles.back} to={localizedPath("/")}>
            <Icon name="arrow-left" />
            {t("Back to results")}
          </Link>
          <ProfileManageBar isCurator={isCurator} isOwner={isOwner} organization={organization} />
        </div>
        <div className={styles.identity}>
          {organization.logoUrl ? (
            <img
              className={styles.logo}
              src={organization.logoUrl}
              alt={`${organization.name} logo`}
            />
          ) : (
            <span className={styles.logo} aria-hidden="true" style={{ background: category.tone }}>
              <CategoryMark category={category} />
            </span>
          )}
          <div className={styles.heading}>
            <h1>{organization.name}</h1>
            <p>
              {[
                t("Umbrella community"),
                ...organization.categories.map((item) => categories.label(item)),
              ].join(" · ")}
            </p>
          </div>
          <div className={styles.actions}>
            <Button size="sm" type="button" onClick={handleShare}>
              <Icon name="share" />
              <span aria-live="polite">
                {shareStatus === "copied"
                  ? t("Link copied")
                  : shareStatus === "error"
                    ? t("Could not copy link")
                    : t("Share")}
              </span>
            </Button>
            <OrganizationActionsMenu
              isAuthenticated={isAuthenticated}
              isCurator={isCurator}
              isOwner={isOwner}
              organization={organization}
            />
          </div>
        </div>
        {description ? <p className={styles.summary}>{description}</p> : null}
        <div className={styles.contacts}>
          {organization.websiteUrl ? (
            <TextLink external to={organization.websiteUrl}>
              {organization.websiteUrl.replace("https://", "")}
            </TextLink>
          ) : null}
          {organization.email ? (
            <TextLink to={`mailto:${organization.email}`}>{organization.email}</TextLink>
          ) : null}
        </div>
        <details className={styles.about}>
          <summary>{t("More about this community")}</summary>
          <div className={styles.aboutBody}>
            <AboutSection areaLabel={areaLabel} isInitiative={false} organization={organization} />
          </div>
        </details>
      </header>
      <UmbrellaSpacesBrowser organization={organization} />
    </main>
  );
}
