import { useTranslation } from "react-i18next";

import { TextLink } from "~/components/ui/text-link";

import { Info } from "./organization-info";
import {
  organizationLegalFormLabels,
  organizationTypeLabels,
  publicPositionStatusLabels,
  religiousAffiliationStatusLabels,
} from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { ProfileDisclosure } from "./profile-disclosure";

import type { AboutSectionProps } from "./organization-profile.types";

export function AboutSection({ areaLabel, isInitiative, organization }: AboutSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} id="about">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>{t("About")}</h2>
      </div>
      {organization.description && organization.description !== "-" ? (
        <p className={styles.body}>{organization.description}</p>
      ) : null}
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
            {organization.websiteUrl ? (
              <TextLink external to={organization.websiteUrl}>
                {organization.websiteUrl.replace("https://", "")}
              </TextLink>
            ) : null}
          </Info>
          <Info icon="mail" title={t("Email")}>
            {organization.email ? (
              <TextLink to={`mailto:${organization.email}`}>{organization.email}</TextLink>
            ) : null}
          </Info>
          <Info icon="phone" title={t("Phone")}>
            {organization.phone ? (
              <TextLink to={`tel:${organization.phone.replace(/\s+/g, "")}`}>
                {organization.phone}
              </TextLink>
            ) : null}
          </Info>
        </div>
      </div>
      {organization.publicPositionStatus || organization.religiousAffiliationStatus ? (
        <div className={styles.disclosures}>
          {organization.publicPositionStatus ? (
            <ProfileDisclosure
              explanation={organization.publicPositionText}
              status={t(publicPositionStatusLabels[organization.publicPositionStatus])}
              title={t("Political alignment disclosure")}
            />
          ) : null}
          {organization.religiousAffiliationStatus ? (
            <ProfileDisclosure
              explanation={organization.religiousAffiliationText}
              status={t(religiousAffiliationStatusLabels[organization.religiousAffiliationStatus])}
              title={t("Religious affiliation disclosure")}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
