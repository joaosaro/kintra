import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useInitiativeBoundary } from "~/features/discovery/hooks/use-initiative-boundary";
import { useCategories } from "~/lib/categories/use-categories";
import {
  getInitiativeBoundaryRequest,
  getInitiativeAreaScopeLabel,
} from "~/lib/organizations/initiative-areas";
import { getCityLabel } from "~/lib/organizations/location-labels";

import * as styles from "./initiative-discovery-pane.css";

import type { TFunction } from "i18next";
import type { OrganizationSummary } from "~/lib/organizations/types";

type InitiativeDiscoveryPaneProps = {
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  onSelect: (slug: string) => void;
};

function getAreaLabel(organization: OrganizationSummary, t: TFunction<"translation", undefined>) {
  if (organization.organizationType !== "initiative") {
    return [organization.neighborhood, organization.city].filter(Boolean).join(", ");
  }

  const cityLabel = getCityLabel(organization.city, t);

  if (!organization.neighborhood) {
    return String(t("{{city}}-wide", { city: cityLabel }));
  }

  return String(
    t("{{area}} and wider {{city}}", {
      area: organization.neighborhood,
      city: cityLabel,
    }),
  );
}

export function InitiativeDiscoveryPane({
  organizations,
  selectedOrganization,
  onSelect,
}: InitiativeDiscoveryPaneProps) {
  const { t } = useTranslation();
  const categories = useCategories();
  const featured = selectedOrganization ?? organizations[0] ?? null;
  const visibleTopics = [
    ...new Set(organizations.flatMap((organization) => organization.categories)),
  ]
    .filter(Boolean)
    .slice(0, 8);
  const boundaryRequest = featured ? getInitiativeBoundaryRequest(featured) : null;
  const initiativeBoundary = useInitiativeBoundary({
    queries: boundaryRequest?.queries ?? [],
  });

  return (
    <section className={styles.initiativePane} aria-label={t("Communities without a fixed space")}>
      <div className={styles.initiativeHeader}>
        <p>
          {t(
            "Communities without a fixed space are discovered by purpose, area, and ways to participate.",
          )}
        </p>
        <h2>{t("Find the right way in")}</h2>
      </div>
      {featured && boundaryRequest ? (
        <div className={styles.initiativeMapCard}>
          <div className={styles.initiativeMapHeader}>
            <div>
              <p className={styles.featuredEyebrow}>{t("Coverage map")}</p>
              <h3>{t("See where this community is active")}</h3>
            </div>
            <div className={styles.initiativeMapMeta}>
              <span>{getInitiativeAreaScopeLabel(featured, t)}</span>
              <strong>{getAreaLabel(featured, t)}</strong>
            </div>
          </div>
          <div className={styles.initiativeMapFrame}>
            <DiscoveryMap
              compact
              initiativeBoundary={initiativeBoundary}
              initiativeReferencePoints={boundaryRequest ? [boundaryRequest.referencePoint] : []}
              organizations={[]}
              selectedOrganization={null}
              focus={{ type: "none" }}
              onSelect={() => undefined}
              mapCenter={boundaryRequest.mapCenter}
              mapZoom={boundaryRequest.mapZoom}
              autoFitBounds={false}
            />
          </div>
        </div>
      ) : null}
      <div className={styles.initiativeGrid}>
        <div className={styles.initiativeBlock}>
          <span className={styles.initiativeBlockIcon}>
            <Icon name="target" />
          </span>
          <h3>{t("Categories")}</h3>
          <div className={styles.initiativeChips}>
            {visibleTopics.length > 0 ? (
              visibleTopics.map((topic) => <span key={topic}>{categories.label(topic)}</span>)
            ) : (
              <span>{t("No topics found")}</span>
            )}
          </div>
        </div>
      </div>
      {featured ? (
        <article className={styles.featuredInitiative}>
          <p className={styles.featuredEyebrow}>{t("Selected community")}</p>
          <h3>{featured.name}</h3>
          <p>{featured.description}</p>
          <dl>
            <div>
              <dt>{t("Scope")}</dt>
              <dd>{getInitiativeAreaScopeLabel(featured, t)}</dd>
            </div>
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
          <h3>{t("No communities without a fixed space found here yet.")}</h3>
          <p>{t("Try a different topic or area, or add a missing community.")}</p>
        </div>
      )}
      <div className={styles.initiativeRail}>
        {organizations.slice(0, 5).map((organization) => (
          <Button
            aria-pressed={featured?.slug === organization.slug}
            key={organization.slug}
            onClick={() => onSelect(organization.slug)}
            type="button"
          >
            <strong>{organization.name}</strong>
            <span>{getAreaLabel(organization, t)}</span>
          </Button>
        ))}
      </div>
    </section>
  );
}
