import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { getCityLabel } from "~/lib/organizations/location-labels";

import * as styles from "./discovery-shell.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

type InitiativeDiscoveryPaneProps = {
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  onSelect: (slug: string) => void;
};

function getAreaLabel(
  organization: OrganizationSummary,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (organization.organizationType !== "initiative") {
    return [organization.neighborhood, organization.city].filter(Boolean).join(", ");
  }

  const cityLabel = getCityLabel(organization.city, t);

  if (!organization.neighborhood) {
    return t("{{city}}-wide", { city: cityLabel });
  }

  return t("{{area}} and wider {{city}}", {
    area: organization.neighborhood,
    city: cityLabel,
  });
}

export function InitiativeDiscoveryPane({
  organizations,
  selectedOrganization,
  onSelect,
}: InitiativeDiscoveryPaneProps) {
  const { t } = useTranslation();
  const featured = selectedOrganization ?? organizations[0] ?? null;
  const visibleTopics = [
    ...new Set(organizations.flatMap((organization) => organization.categories)),
  ]
    .filter(Boolean)
    .slice(0, 8);
  const visibleAreas = [
    ...new Set(organizations.map((organization) => getAreaLabel(organization, t))),
  ]
    .filter(Boolean)
    .slice(0, 5);

  return (
    <section className={styles.initiativePane} aria-label={t("Initiative discovery")}>
      <div className={styles.initiativeHeader}>
        <p>{t("Initiatives are discovered by purpose, area, and ways to participate.")}</p>
        <h2>{t("Find the right way in")}</h2>
      </div>
      <div className={styles.initiativeGrid}>
        <div className={styles.initiativeBlock}>
          <span className={styles.initiativeBlockIcon}>
            <Icon name="target" />
          </span>
          <h3>{t("Topics")}</h3>
          <div className={styles.initiativeChips}>
            {visibleTopics.length > 0 ? (
              visibleTopics.map((topic) => <span key={topic}>{topic}</span>)
            ) : (
              <span>{t("No topics found")}</span>
            )}
          </div>
        </div>
        <div className={styles.initiativeBlock}>
          <span className={styles.initiativeBlockIcon}>
            <Icon name="world" />
          </span>
          <h3>{t("Area of activity")}</h3>
          <div className={styles.initiativeChips}>
            {visibleAreas.length > 0 ? (
              visibleAreas.map((area) => <span key={area}>{area}</span>)
            ) : (
              <span>{t("Area-wide")}</span>
            )}
          </div>
        </div>
      </div>
      {featured ? (
        <article className={styles.featuredInitiative}>
          <p className={styles.featuredEyebrow}>{t("Selected initiative")}</p>
          <h3>{featured.name}</h3>
          <p>{featured.description}</p>
          <dl>
            <div>
              <dt>{t("Area")}</dt>
              <dd>{getAreaLabel(featured, t)}</dd>
            </div>
            <div>
              <dt>{t("Good first step")}</dt>
              <dd>
                {t("Read how to join, contact the organizers, or follow their next activity.")}
              </dd>
            </div>
          </dl>
        </article>
      ) : (
        <div className={styles.featuredInitiative}>
          <h3>{t("No initiatives found here yet.")}</h3>
          <p>{t("Try a different topic or area, or add a missing initiative.")}</p>
        </div>
      )}
      <div className={styles.initiativeRail}>
        {organizations.slice(0, 5).map((organization) => (
          <button
            aria-pressed={featured?.slug === organization.slug}
            key={organization.slug}
            onClick={() => onSelect(organization.slug)}
            type="button"
          >
            <strong>{organization.name}</strong>
            <span>{getAreaLabel(organization, t)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
