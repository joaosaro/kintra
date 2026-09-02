import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Button } from "~/components/ui/button";
import { composeDiscoveryResults } from "~/lib/discovery/result-composition";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import {
  getFilteredByOrganizationType,
  getFirstMappableSlug,
  getInitialSelectedSlug,
  getLocationConfig,
  getLocationScopeKey,
  getSelectedOrganization,
  organizationMatchesFilters,
  shouldShowMap,
} from "./discovery-filtering";
import { DiscoveryMap } from "./discovery-map";
import * as styles from "./discovery-shell.css";
import { InitiativeDiscoveryPane } from "./initiative-discovery-pane";
import { ResultsPanel } from "./results-panel";
import { useDiscoveryFilters } from "../hooks/use-discovery-filters";

import type { DiscoveryMapFocus, DiscoveryPayload } from "~/lib/discovery/types";
import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationSummary,
  OrganizationType,
} from "~/lib/organizations/types";

function getPaneClassName(hidden: boolean) {
  if (hidden) {
    return `${styles.paneWrapper} ${styles.mobileHidden}`;
  }

  return styles.paneWrapper;
}

function shouldAutoFitMapToResults({
  category,
  locationFilter,
  normalizedQuery,
  organizationLegalForm,
  publicPositionStatus,
  religiousAffiliationStatus,
  umbrellaStructure,
}: {
  category: CategoryKey | "all";
  locationFilter: LocationFilter;
  normalizedQuery: string;
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  umbrellaStructure: "all" | "independent" | "part_of_umbrella" | "umbrella_only";
}) {
  return (
    locationFilter.type !== "city" ||
    Boolean(normalizedQuery) ||
    category !== "all" ||
    organizationLegalForm !== "all" ||
    publicPositionStatus !== "all" ||
    religiousAffiliationStatus !== "all" ||
    umbrellaStructure !== "all"
  );
}

function getVisibleFocus(
  focus: DiscoveryMapFocus,
  organizations: OrganizationSummary[],
): DiscoveryMapFocus {
  if (focus.type === "none") {
    return focus;
  }

  const visibleSlugs = new Set(organizations.map((organization) => organization.slug));

  if (focus.type === "space") {
    return visibleSlugs.has(focus.slug) ? focus : { type: "none" };
  }

  const childSlugs = focus.childSlugs.filter((slug) => visibleSlugs.has(slug));

  if (childSlugs.length === 0) {
    return { type: "none" };
  }

  return { ...focus, childSlugs };
}

export function DiscoveryShell({
  discovery,
  isAuthenticated,
  savedSlugs,
}: {
  discovery: DiscoveryPayload;
  isAuthenticated: boolean;
  savedSlugs: string[];
}) {
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const isMobileViewport = useIsMobileViewport();
  const organizations = discovery.organizations;
  const [view, setView] = useState<"list" | "map">("list");
  const { actions: filterActions, filters } = useDiscoveryFilters(discovery.filters);
  const [focus, setFocus] = useState<DiscoveryMapFocus>(discovery.focus);
  const {
    category,
    locationFilter,
    organizationLegalForm,
    organizationType,
    publicPositionStatus,
    query,
    religiousAffiliationStatus,
    umbrellaStructure,
  } = filters;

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
        publicPositionStatus,
        religiousAffiliationStatus,
        umbrellaStructure,
      });
    });
  }, [
    category,
    locationFilter,
    organizationLegalForm,
    organizationType,
    organizations,
    publicPositionStatus,
    query,
    religiousAffiliationStatus,
    umbrellaStructure,
  ]);

  const { results } = useMemo(
    () => composeDiscoveryResults({ locationFilter, organizations: filtered, query }),
    [filtered, locationFilter, query],
  );
  const normalizedQuery = query.trim().toLowerCase();
  const isInitiativeMode = organizationType === "initiative";
  const visibleFocus = getVisibleFocus(focus, filtered);
  const focusedSlug = visibleFocus.type === "space" ? visibleFocus.slug : null;
  const selected = getSelectedOrganization(organizations, focusedSlug);
  const locationConfig = getLocationConfig(locationFilter);
  const autoFitMapToResults = shouldAutoFitMapToResults({
    category,
    locationFilter,
    normalizedQuery,
    organizationLegalForm,
    publicPositionStatus,
    religiousAffiliationStatus,
    umbrellaStructure,
  });
  const shouldMountMap = shouldShowMap({
    hydrated,
    isInitiativeMode,
    isMobileViewport,
    view,
  });

  function handleLocationChange(next: LocationFilter) {
    const scopeChanged = getLocationScopeKey(next) !== getLocationScopeKey(locationFilter);
    filterActions.setLocationFilter(next);

    if (scopeChanged) {
      setFocus({ type: "none" });
    }
  }

  function handleSelect(slug: string) {
    setFocus({ type: "space", slug });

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

    filterActions.setOrganizationType(next);
    if (next === "initiative") {
      const initialSlug = getInitialSelectedSlug(nextCandidates);
      setFocus(initialSlug ? { type: "space", slug: initialSlug } : { type: "none" });
      setView("list");

      return;
    }

    const firstSlug = getFirstMappableSlug(nextCandidates);
    setFocus(firstSlug ? { type: "space", slug: firstSlug } : { type: "none" });
  }

  function handleFocus(nextFocus: DiscoveryMapFocus) {
    setFocus(nextFocus);

    if (!isMobileViewport || isInitiativeMode) {
      return;
    }

    setView("map");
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
        focus={visibleFocus}
        onSelect={handleSelect}
        onCloseSelection={() => setFocus({ type: "none" })}
        mapCenter={locationConfig.center}
        mapZoom={locationConfig.zoom}
        autoFitBounds={autoFitMapToResults}
      />
    );
  }

  return (
    <main className={styles.page}>
      <SiteHeader />
      <div className={styles.shell}>
        <div className={getPaneClassName(view === "map")}>
          <ResultsPanel
            resultSet={{
              allOrganizations: organizations,
              organizations: filtered,
              results,
            }}
            filters={filters}
            filterActions={{
              ...filterActions,
              setLocationFilter: handleLocationChange,
              setOrganizationType: handleOrganizationTypeChange,
            }}
            selection={{
              focus: visibleFocus,
              onFocus: handleFocus,
              onSelect: handleSelect,
            }}
            viewer={{ isAuthenticated, savedSlugs }}
          />
        </div>
        <div className={getPaneClassName(view === "list")}>{renderMapPaneContent()}</div>
      </div>
      <div className={getToggleButtonClassName()}>
        <Button
          leadingIcon={<Icon name={getToggleIconName()} />}
          type="button"
          variant="primary"
          onClick={toggleMobileView}
        >
          {getToggleLabel()}
        </Button>
      </div>
    </main>
  );
}
