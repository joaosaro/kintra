import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { useProfileSectionNav } from "~/features/organizations/hooks/use-profile-section-nav";
import { useShareOrganization } from "~/features/organizations/hooks/use-share-organization";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AboutSection } from "./about-section";
import { ActivitiesSection } from "./activities-section";
import { MemberAffiliationControl } from "./member-affiliation-control";
import { activityText, supportText } from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { PeopleConnectedPanel } from "./people-connected-panel";
import { ProfileActionsPanel } from "./profile-actions-panel";
import { ProfileHero } from "./profile-hero";
import { ProfileMapSection } from "./profile-map-section";
import { ProfileTabs } from "./profile-tabs";
import { SupportSection } from "./support-section";

import type { OrganizationProfileProps } from "./organization-profile.types";

export function OrganizationProfile({
  canSeeAllAffiliations = false,
  isAuthenticated = false,
  isCurator = false,
  isOwner = false,
  isSaved = false,
  locationEdit = null,
  memberAffiliation = null,
  organization,
  publicAffiliationStats = { members: [], relationships: [], total: 0 },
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
        </div>
        <ProfileHero
          areaLabel={areaLabel}
          isAuthenticated={isAuthenticated}
          isUmbrella={isUmbrella}
          organization={organization}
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
              {isAuthenticated ? (
                <>
                  <MemberAffiliationControl affiliation={memberAffiliation} />
                  <PeopleConnectedPanel
                    canSeeAllAffiliations={canSeeAllAffiliations}
                    isAuthenticated={isAuthenticated}
                    memberAffiliation={memberAffiliation}
                    stats={publicAffiliationStats}
                  />
                </>
              ) : null}
            </aside>
          </div>
        ) : null}
      </div>
    </main>
  );
}
