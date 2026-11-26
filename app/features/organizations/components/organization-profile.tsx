import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { useProfileSectionNav } from "~/features/organizations/hooks/use-profile-section-nav";
import { useShareOrganization } from "~/features/organizations/hooks/use-share-organization";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCityLabel } from "~/lib/organizations/location-labels";

import { AboutSection } from "./about-section";
import { ActivitiesSection } from "./activities-section";
import { MemberAffiliationControl } from "./member-affiliation-control";
import { activityText, supportText } from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { PeopleConnectedPanel } from "./people-connected-panel";
import { ProfileActionsPanel } from "./profile-actions-panel";
import { ProfileHero } from "./profile-hero";
import { ProfileManageBar } from "./profile-manage-bar";
import { ProfileMapSection } from "./profile-map-section";
import { ProfileTabs } from "./profile-tabs";
import { SupportSection } from "./support-section";
import { UmbrellaProfile } from "./umbrella-profile";

import type { OrganizationProfileProps } from "./organization-profile.types";

export function OrganizationProfile({
  isAuthenticated = false,
  isCurator = false,
  isOwner = false,
  isSaved = false,
  memberAffiliation = null,
  organization,
  publicAffiliationStats = { members: [], total: 0 },
}: OrganizationProfileProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isUmbrella = organization.isUmbrella;
  const { activeSection, handleSectionClick } = useProfileSectionNav();
  const { handleShare, shareStatus } = useShareOrganization(organization);
  const activitiesText = activityText(organization);
  const helpText = supportText(organization);
  const isInitiative = organization.organizationType === "initiative";
  const closingImage = organization.heroImageUrls[1];
  const cityLabel = getCityLabel(organization.city, t);
  const areaLabel = isInitiative
    ? organization.neighborhood
      ? t("{{area}} and wider {{city}}", { area: organization.neighborhood, city: cityLabel })
      : t("{{city}}-wide", { city: cityLabel })
    : [organization.neighborhood, organization.city].filter(Boolean).join(", ");

  if (isUmbrella) {
    return (
      <UmbrellaProfile
        areaLabel={areaLabel}
        isAuthenticated={isAuthenticated}
        isCurator={isCurator}
        isOwner={isOwner}
        organization={organization}
      />
    );
  }

  return (
    <main className={styles.page}>
      <SiteHeader />
      <div className={styles.main}>
        <div className={styles.topBar}>
          <Link className={styles.back} to={localizedPath("/")}>
            <Icon name="arrow-left" />
            {t("Back to results")}
          </Link>
          <ProfileManageBar isCurator={isCurator} isOwner={isOwner} organization={organization} />
        </div>
        <ProfileHero areaLabel={areaLabel} organization={organization} />
        <div className={styles.profileBody}>
          <ProfileTabs
            activeSection={activeSection}
            isInitiative={isInitiative}
            onSectionClick={handleSectionClick}
          />
          <div className={styles.profileContent}>
            <div className={styles.sections}>
              <AboutSection
                areaLabel={areaLabel}
                isInitiative={isInitiative}
                organization={organization}
              />
              <SupportSection text={helpText} />
              <ActivitiesSection text={activitiesText} />
              <ProfileMapSection
                areaLabel={areaLabel}
                isInitiative={isInitiative}
                organization={organization}
              />
            </div>
            <aside className={styles.profileRail} aria-label={t("Profile sidebar")}>
              <ProfileActionsPanel
                handleShare={handleShare}
                isAuthenticated={isAuthenticated}
                isCurator={isCurator}
                isOwner={isOwner}
                isSaved={isSaved}
                organization={organization}
                shareStatus={shareStatus}
              />
              <PeopleConnectedPanel
                isAuthenticated={isAuthenticated}
                memberAffiliation={memberAffiliation}
                organization={organization}
                stats={publicAffiliationStats}
              />
              {isAuthenticated ? (
                <>
                  <MemberAffiliationControl affiliation={memberAffiliation} />
                </>
              ) : null}
            </aside>
          </div>
        </div>
        {closingImage ? (
          <img className={styles.closingImage} src={closingImage} alt={organization.name} />
        ) : null}
      </div>
    </main>
  );
}
