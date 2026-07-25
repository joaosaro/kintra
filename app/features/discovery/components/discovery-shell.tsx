import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/ui/site-header";
import { getCity } from "~/lib/organizations/cities";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import { DiscoveryMap } from "./discovery-map";
import * as styles from "./discovery-shell.css";
import { ResultsPanel } from "./results-panel";

import type {
  CategoryKey,
  LocationFilter,
  OrganizationLegalForm,
  OrganizationSummary,
  OrganizationType,
} from "~/lib/organizations/types";

function getFirstMappableSlug(organizations: OrganizationSummary[]) {
  return organizations.find((organization) => organization.location)?.slug ?? null;
}

function getInitialSelectedSlug(organizations: OrganizationSummary[]) {
  return (
    organizations.find((organization) => organization.organizationType === "initiative")?.slug ??
    null
  );
}

function InitiativeDiscoveryPane({
  organizations,
  selectedOrganization,
  onSelect,
}: {
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  onSelect: (slug: string) => void;
}) {
  const { t } = useTranslation();
  const getAreaLabel = (organization: OrganizationSummary) => {
    if (organization.organizationType === "initiative") {
      return organization.neighborhood
        ? t("{{area}} and wider Lisbon", { area: organization.neighborhood })
        : t("Lisbon-wide");
    }

    return [organization.neighborhood, organization.city].filter(Boolean).join(", ");
  };
  const featured = selectedOrganization ?? organizations[0] ?? null;
  const visibleTopics = [
    ...new Set(organizations.flatMap((organization) => organization.categories)),
  ]
    .filter(Boolean)
    .slice(0, 8);
  const visibleAreas = [...new Set(organizations.map(getAreaLabel))].filter(Boolean).slice(0, 5);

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
              <span>{t("Lisbon-wide")}</span>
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
              <dd>{getAreaLabel(featured)}</dd>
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
            <span>{getAreaLabel(organization)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function DiscoveryShell({
  organizations,
  isAuthenticated,
  savedSlugs,
}: {
  organizations: OrganizationSummary[];
  isAuthenticated: boolean;
  savedSlugs: string[];
}) {
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const isMobileViewport = useIsMobileViewport();
  const [view, setView] = useState<"list" | "map">("list");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [organizationLegalForm, setOrganizationLegalForm] = useState<OrganizationLegalForm | "all">(
    "all",
  );
  const [organizationType, setOrganizationType] = useState<OrganizationType | "all">("space");
  const [locationFilter, setLocationFilter] = useState<LocationFilter>({
    type: "city",
    city: "Lisbon",
  });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return organizations.filter((organization) => {
      const locationMatches =
        organization.city === locationFilter.city &&
        (locationFilter.type !== "neighborhood" ||
          organization.neighborhood === locationFilter.neighborhood);
      const categoryMatches = category === "all" || organization.primaryCategory === category;
      const organizationLegalFormMatches =
        organizationLegalForm === "all" ||
        organization.organizationLegalForm === organizationLegalForm;
      const organizationTypeMatches =
        organizationType === "all" || organization.organizationType === organizationType;
      const text = [
        organization.name,
        organization.neighborhood,
        organization.description,
        ...organization.categories,
      ]
        .join(" ")
        .toLowerCase();

      return (
        locationMatches &&
        categoryMatches &&
        organizationLegalFormMatches &&
        organizationTypeMatches &&
        (!normalized || text.includes(normalized))
      );
    });
  }, [category, locationFilter, organizationLegalForm, organizationType, organizations, query]);

  const isInitiativeMode = organizationType === "initiative";
  const visibleSelectedSlug =
    selectedSlug !== null && !filtered.some((item) => item.slug === selectedSlug)
      ? isInitiativeMode
        ? (filtered[0]?.slug ?? null)
        : getFirstMappableSlug(filtered)
      : selectedSlug;
  const selected = organizations.find((item) => item.slug === visibleSelectedSlug) ?? null;
  const cityConfig = getCity(locationFilter.city as Parameters<typeof getCity>[0]);
  const shouldMountMap = hydrated && !isInitiativeMode && (!isMobileViewport || view === "map");

  function handleLocationChange(next: LocationFilter) {
    const cityChanged = next.city !== locationFilter.city;
    setLocationFilter(next);
    if (cityChanged) {
      setQuery("");
      setCategory("all");
      setOrganizationLegalForm("all");
      setOrganizationType("space");
      setSelectedSlug(
        getFirstMappableSlug(
          organizations.filter((organization) => organization.city === next.city),
        ),
      );
    }
  }

  function handleSelect(slug: string) {
    setSelectedSlug(slug);
    if (isMobileViewport && !isInitiativeMode) {
      setView("map");
    }
  }

  function handleOrganizationTypeChange(next: OrganizationType | "all") {
    const nextCandidates =
      next === "all"
        ? organizations
        : organizations.filter((organization) => organization.organizationType === next);

    setOrganizationType(next);
    setSelectedSlug(
      next === "initiative"
        ? getInitialSelectedSlug(nextCandidates)
        : getFirstMappableSlug(nextCandidates),
    );
    if (next === "initiative") {
      setView("list");
    }
  }

  return (
    <main className={styles.page}>
      <SiteHeader mode="discovery" />
      <div className={styles.shell}>
        <div
          className={
            view === "map" ? `${styles.paneWrapper} ${styles.mobileHidden}` : styles.paneWrapper
          }
        >
          <ResultsPanel
            organizations={filtered}
            allOrganizations={organizations}
            query={query}
            category={category}
            organizationLegalForm={organizationLegalForm}
            organizationType={organizationType}
            locationFilter={locationFilter}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onOrganizationLegalFormChange={setOrganizationLegalForm}
            onOrganizationTypeChange={handleOrganizationTypeChange}
            onLocationChange={handleLocationChange}
            onSelect={handleSelect}
            selectedSlug={visibleSelectedSlug}
            isAuthenticated={isAuthenticated}
            savedSlugs={savedSlugs}
          />
        </div>
        <div
          className={
            view === "list" ? `${styles.paneWrapper} ${styles.mobileHidden}` : styles.paneWrapper
          }
        >
          {isInitiativeMode ? (
            <InitiativeDiscoveryPane
              organizations={filtered}
              selectedOrganization={selected}
              onSelect={handleSelect}
            />
          ) : shouldMountMap ? (
            <DiscoveryMap
              organizations={filtered}
              selectedOrganization={selected}
              onSelect={handleSelect}
              onCloseSelection={() => setSelectedSlug(null)}
              mapCenter={cityConfig.center}
              mapZoom={cityConfig.zoom}
            />
          ) : null}
        </div>
      </div>
      <button
        type="button"
        className={`${styles.toggleButton} ${isInitiativeMode ? styles.toggleButtonHidden : ""}`}
        onClick={() => setView((v) => (v === "list" ? "map" : "list"))}
      >
        <Icon name={view === "list" ? "map-pin" : "grid"} />
        {view === "list" ? t("Map") : t("List")}
      </button>
    </main>
  );
}
