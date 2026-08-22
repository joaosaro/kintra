import { useTranslation } from "react-i18next";

import { AboutEditor } from "./about-editor";
import { ContactEditor } from "./contact-editor";
import { Info } from "./organization-info";
import {
  organizationLegalFormLabels,
  organizationTypeLabels,
  publicPositionStatusLabels,
  religiousAffiliationStatusLabels,
} from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { PublicPositionEditor } from "./public-position-editor";
import { ReligiousAffiliationEditor } from "./religious-affiliation-editor";

import type { AboutSectionProps } from "./organization-profile.types";

export function AboutSection({
  areaLabel,
  canEditProfile,
  isCurator,
  isInitiative,
  organization,
}: AboutSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} id="about">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>{t("About")}</h2>
        {canEditProfile ? <AboutEditor organization={organization} /> : null}
      </div>
      <p className={styles.body}>{organization.description} </p>
      <div className={styles.tags}>
        {organization.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <div className={styles.infoSection}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.subheading}>{t("Practical information")}</h3>
        </div>
        <div className={styles.info}>
          {organization.organizationLegalForm ? (
            <Info icon="users" title={t("Legal form")}>
              {t(organizationLegalFormLabels[organization.organizationLegalForm])}
            </Info>
          ) : null}
          <Info icon="target" title={t("Entity type")}>
            {t(organizationTypeLabels[organization.organizationType])}
          </Info>
          {isInitiative ? (
            <Info icon="world" title={t("Area of activity")}>
              {areaLabel}
            </Info>
          ) : null}
          {organization.entranceCriteria ? (
            <Info icon="users" title={t("Entrance criteria")}>
              {organization.entranceCriteria}
            </Info>
          ) : null}
          <Info icon="world" title={t("Website")}>
            <a href={organization.websiteUrl}>{organization.websiteUrl.replace("https://", "")}</a>
          </Info>
          <Info icon="mail" title={t("Email")}>
            {organization.email}
          </Info>
          <Info icon="phone" title={t("Phone")}>
            {organization.phone}
          </Info>
        </div>
        {canEditProfile ? (
          <div className={styles.inlineContactEdit}>
            <ContactEditor organization={organization} />
          </div>
        ) : null}
      </div>
      {organization.publicPositionStatus || isCurator ? (
        <div className={styles.publicPosition}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.subheading}>{t("Political alignment disclosure")}</h3>
            {isCurator ? <PublicPositionEditor organization={organization} /> : null}
          </div>
          {organization.publicPositionStatus ? (
            <p className={styles.body}>
              {t(publicPositionStatusLabels[organization.publicPositionStatus])}
            </p>
          ) : null}
          {organization.publicPositionText ? (
            <p className={styles.body}>{organization.publicPositionText}</p>
          ) : null}
        </div>
      ) : null}
      {organization.religiousAffiliationStatus || isCurator ? (
        <div className={styles.publicPosition}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.subheading}>{t("Religious affiliation disclosure")}</h3>
            {isCurator ? <ReligiousAffiliationEditor organization={organization} /> : null}
          </div>
          {organization.religiousAffiliationStatus ? (
            <p className={styles.body}>
              {t(religiousAffiliationStatusLabels[organization.religiousAffiliationStatus])}
            </p>
          ) : null}
          {organization.religiousAffiliationText ? (
            <p className={styles.body}>{organization.religiousAffiliationText}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
