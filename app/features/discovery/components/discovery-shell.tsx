import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/ui/site-header";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import {
  defaultLocationFilter,
  getFilteredByOrganizationType,
  getFirstMappableSlug,
  getInitialSelectedSlug,
  getLocationConfig,
  getLocationScopeKey,
  getSelectedOrganization,
  getVisibleSelectedSlug,
  organizationMatchesFilters,
  organizationMatchesLocation,
  readStoredLocationFilter,
  shouldShowMap,
  writeStoredLocationFilter,
} from "./discovery-filtering";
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

function getPaneClassName(hidden: boolean) {
  if (hidden) {
    return `${styles.paneWrapper} ${styles.mobileHidden}`;
  }

  return styles.paneWrapper;
}

function getAreaLabel(
  organization: OrganizationSummary,
  t: ReturnType<typeof useTranslation>["t"],
) {
  if (organization.organizationType !== "initiative") {
    return [organization.neighborhood, organization.city].filter(Boolean).join(", ");
  }

  if (!organization.neighborhood) {
    return t("Lisbon-wide");
  }

  return t("{{area}} and wider Lisbon", { area: organization.neighborhood });
}

function shouldAutoFitMapToResults({
  category,
  locationFilter,
  normalizedQuery,
  organizationLegalForm,
}: {
  category: CategoryKey | "all";
  locationFilter: LocationFilter;
  normalizedQuery: string;
  organizationLegalForm: OrganizationLegalForm | "all";
}) {
  return (
    locationFilter.type !== "city" ||
    Boolean(normalizedQuery) ||
    category !== "all" ||
    organizationLegalForm !== "all"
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
  const [locationFilter, setLocationFilter] = useState<LocationFilter>(defaultLocationFilter);
  const [locationFilterRestored, setLocationFilterRestored] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const storedLocationFilter = readStoredLocationFilter(window.localStorage);

      if (storedLocationFilter) {
        setLocationFilter(storedLocationFilter);
      }

      setLocationFilterRestored(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  useEffect(() => {
    if (!locationFilterRestored) {
      return;
    }

    writeStoredLocationFilter(window.localStorage, locationFilter);
  }, [locationFilter, locationFilterRestored]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return organizations.filter((organization) => {
      return organizationMatchesFilters({
        category,
        locationFilter,
        normalizedQuery: normalized,
        organization,
        organizationLegalForm,
        organizationType,
      });
    });
  }, [category, locationFilter, organizationLegalForm, organizationType, organizations, query]);

  const normalizedQuery = query.trim().toLowerCase();
  const isInitiativeMode = organizationType === "initiative";
  const visibleSelectedSlug = getVisibleSelectedSlug({
    filtered,
    isInitiativeMode,
    selectedSlug,
  });
  const selected = getSelectedOrganization(organizations, visibleSelectedSlug);
  const locationConfig = getLocationConfig(locationFilter);
  const autoFitMapToResults = shouldAutoFitMapToResults({
    category,
    locationFilter,
    normalizedQuery,
    organizationLegalForm,
  });
  const shouldMountMap = shouldShowMap({
    hydrated,
    isInitiativeMode,
    isMobileViewport,
    view,
  });

  function handleLocationChange(next: LocationFilter) {
    const scopeChanged = getLocationScopeKey(next) !== getLocationScopeKey(locationFilter);
    setLocationFilter(next);
    if (scopeChanged) {
      setQuery("");
      setCategory("all");
      setOrganizationLegalForm("all");
      setOrganizationType("space");
      setSelectedSlug(
        getFirstMappableSlug(
          organizations.filter((organization) => organizationMatchesLocation(organization, next)),
        ),
      );
    }
  }

  function handleSelect(slug: string) {
    setSelectedSlug(slug);

    if (!isMobileViewport) {
      return;
    }

    if (isInitiativeMode) {
      return;
    }

    setView("map");
  }

  function handleOrganizationTypeChange(next: OrganizationType | "all") {
    const nextCandidates = getFilteredByOrganizationType(organizations, next);

    setOrganizationType(next);
    if (next === "initiative") {
      setSelectedSlug(getInitialSelectedSlug(nextCandidates));
      setView("list");

      return;
    }

    setSelectedSlug(getFirstMappableSlug(nextCandidates));
  }

  function toggleMobileView() {
    if (view === "list") {
      setView("map");

      return;
    }

    setView("list");
  }

  function getToggleIconName(): "map-pin" | "grid" {
    if (view === "list") {
      return "map-pin";
    }

    return "grid";
  }

  function getToggleLabel() {
    if (view === "list") {
      return t("Map");
    }

    return t("List");
  }

  function getToggleButtonClassName() {
    if (isInitiativeMode) {
      return `${styles.toggleButton} ${styles.toggleButtonHidden}`;
    }

    return styles.toggleButton;
  }

  function renderMapPaneContent() {
    if (isInitiativeMode) {
      return (
        <InitiativeDiscoveryPane
          organizations={filtered}
          selectedOrganization={selected}
          onSelect={handleSelect}
        />
      );
    }

    if (!shouldMountMap) {
      return null;
    }

    return (
      <DiscoveryMap
        organizations={filtered}
        selectedOrganization={selected}
        onSelect={handleSelect}
        onCloseSelection={() => setSelectedSlug(null)}
        mapCenter={locationConfig.center}
        mapZoom={locationConfig.zoom}
        autoFitBounds={autoFitMapToResults}
      />
    );
  }

  return (
    <main className={styles.page}>
      <SiteHeader mode="discovery" />
      <div className={styles.shell}>
        <div className={getPaneClassName(view === "map")}>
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
        <div className={getPaneClassName(view === "list")}>{renderMapPaneContent()}</div>
      </div>
      <button type="button" className={getToggleButtonClassName()} onClick={toggleMobileView}>
        <Icon name={getToggleIconName()} />
        {getToggleLabel()}
      </button>
    </main>
  );
}
