import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { useProfileSectionNav } from "~/features/organizations/hooks/use-profile-section-nav";
import { useShareOrganization } from "~/features/organizations/hooks/use-share-organization";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AboutSection } from "./about-section";
import { ActivitiesSection } from "./activities-section";
import { activityText, supportText } from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { ProfileHero } from "./profile-hero";
import { ProfileMapSection } from "./profile-map-section";
import { ProfileTabs } from "./profile-tabs";
import { SupportSection } from "./support-section";

import type { OrganizationProfileProps } from "./organization-profile.types";

export function OrganizationProfile({
  isAuthenticated = false,
  isCurator = false,
  isOwner = false,
  isSaved = false,
  locationEdit = null,
  organization,
}: OrganizationProfileProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isUmbrella = organization.isUmbrella;
  const { activeSection, handleSectionClick } = useProfileSectionNav();
  const { handleShare, shareStatus } = useShareOrganization(organization);
  const canEditProfile = isCurator || isOwner;
  const activitiesText = activityText(organization);
  const helpText = supportText(organization);
  const isInitiative = organization.organizationType === "initiative";
  const areaLabel = isInitiative
    ? organization.neighborhood
      ? t("{{area}} and wider Lisbon", { area: organization.neighborhood })
      : t("Lisbon-wide")
    : [organization.neighborhood, organization.city].filter(Boolean).join(", ");

  return (
    <main className={styles.page}>
      <SiteHeader mode="profile" />
      <div className={styles.main}>
        <div className={styles.topBar}>
          <Link className={styles.back} to={localizedPath("/")}>
            <Icon name="arrow-left" />
            {t("Back to results")}
          </Link>
          {isCurator || isOwner ? (
            <Link
              className={styles.editLink}
              to={localizedPath(`/organizations/${organization.slug}/edit`)}
            >
              {isOwner ? t("Manage organization") : t("Edit")}
            </Link>
          ) : null}
        </div>
        <ProfileHero
          areaLabel={areaLabel}
          handleShare={handleShare}
          isAuthenticated={isAuthenticated}
          isSaved={isSaved}
          isUmbrella={isUmbrella}
          organization={organization}
          shareStatus={shareStatus}
        />
        {!isUmbrella ? (
          <div className={styles.profileContent}>
            <ProfileTabs
              activeSection={activeSection}
              isInitiative={isInitiative}
              isUmbrella={isUmbrella}
              onSectionClick={handleSectionClick}
            />
            <div className={styles.sections}>
              <AboutSection
                areaLabel={areaLabel}
                canEditProfile={canEditProfile}
                isCurator={isCurator}
                isInitiative={isInitiative}
                organization={organization}
              />
              <ActivitiesSection
                canEditProfile={canEditProfile}
                organization={organization}
                text={activitiesText}
              />
              <SupportSection
                canEditProfile={canEditProfile}
                organization={organization}
                text={helpText}
              />
              <ProfileMapSection
                areaLabel={areaLabel}
                canEditProfile={canEditProfile}
                isInitiative={isInitiative}
                isUmbrella={isUmbrella}
                locationEdit={locationEdit}
                organization={organization}
              />
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
