import { useDeferredValue, useMemo, useState } from "react";
import { useLocation, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { composeDiscoveryView } from "~/lib/discovery/discovery-view";
import {
  indexEntriesToSummaries,
  mergeDiscoveryCard,
  mergeResultItemCards,
} from "~/lib/discovery/index-summaries";
import { getResultCardId, paginateResults } from "~/lib/discovery/pagination";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import {
  getFilteredByOrganizationType,
  getFirstMappableSlug,
  getInitialSelectedSlug,
  getLocationConfig,
  getLocationScopeKey,
  getSelectedOrganization,
  shouldShowMap,
} from "./discovery-filtering";
import { DiscoveryHero } from "./discovery-hero";
import { DiscoveryMapPane } from "./discovery-map-pane";
import { DiscoveryOnboarding } from "./discovery-onboarding";
import * as styles from "./discovery-shell.css";
import { MobileViewToggle } from "./mobile-view-toggle";
import { ResultsPanel } from "./results-panel";
import { useDirectorySearch } from "../hooks/use-directory-search";
import { useDiscoveryCards } from "../hooks/use-discovery-cards";
import { useDiscoveryFilters } from "../hooks/use-discovery-filters";
import { useDiscoveryIndex } from "../hooks/use-discovery-index";
import { useDiscoveryOnboarding } from "../hooks/use-discovery-onboarding";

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
  enableFirstRunGuide = false,
  enableLandingHero = false,
  isAuthenticated,
  savedSlugs,
}: {
  discovery: DiscoveryPayload;
  enableFirstRunGuide?: boolean;
  enableLandingHero?: boolean;
  isAuthenticated: boolean;
  savedSlugs: string[];
}) {
  const hydrated = useHydrated();
  const location = useLocation();
  const navigation = useNavigation();
  const isMobileViewport = useIsMobileViewport();
  const { initialView, version } = discovery;
  const preloadedOrganizations = discovery.organizations;
  const loadsIndex = !preloadedOrganizations;
  const indexEntries = useDiscoveryIndex(version, loadsIndex);
  const organizations = useMemo(
    () => preloadedOrganizations ?? (indexEntries ? indexEntriesToSummaries(indexEntries) : null),
    [indexEntries, preloadedOrganizations],
  );
  const [view, setView] = useState<"list" | "map">("list");
  const [listExpanded, setListExpanded] = useState(false);
  const onboarding = useDiscoveryOnboarding(enableFirstRunGuide);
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
  const search = useDirectorySearch(query, version, loadsIndex);

  // Until the index loads, the server-rendered page is shown as is.
  // Recomposing 10k entries can take a few hundred ms on slow phones; deferring
  // keeps typing and chip toggles responsive while the list catches up.
  const deferredFilters = useDeferredValue(filters);
  const deferredSearchMatches = useDeferredValue(search.matches);
  const discoveryView = useMemo(
    () =>
      organizations
        ? composeDiscoveryView({
            filters: deferredFilters,
            organizations,
            search: deferredSearchMatches,
          })
        : null,
    [deferredFilters, deferredSearchMatches, organizations],
  );
  const sorted = useMemo(() => discoveryView?.organizations ?? [], [discoveryView]);

  // "Show more" pages reset whenever the filters change.
  const filtersKey = JSON.stringify(filters);
  const [pageState, setPageState] = useState({ filtersKey, pages: discovery.page });
  const visiblePages = pageState.filtersKey === filtersKey ? pageState.pages : 1;
  const resultsPage = useMemo(
    () =>
      discoveryView
        ? paginateResults(discoveryView.results, visiblePages)
        : {
            items: initialView.results,
            cardIds: initialView.results.map(getResultCardId),
            hasMore: initialView.hasMore,
          },
    [discoveryView, initialView, visiblePages],
  );
  const normalizedQuery = query.trim().toLowerCase();
  const isInitiativeMode = organizationType === "initiative";
  const visibleFocus = getVisibleFocus(focus, sorted);
  const focusedSlug = visibleFocus.type === "space" ? visibleFocus.slug : null;
  const selectedSummary = organizations
    ? getSelectedOrganization(organizations, focusedSlug)
    : null;
  const cards = useDiscoveryCards({
    enabled: loadsIndex,
    ids: selectedSummary ? [...resultsPage.cardIds, selectedSummary.id] : resultsPage.cardIds,
    initialCards: initialView.cards,
    version,
  });
  const visibleResults = useMemo(
    () => resultsPage.items.map((item) => mergeResultItemCards(item, cards)),
    [cards, resultsPage.items],
  );
  const selected = selectedSummary
    ? mergeDiscoveryCard(selectedSummary, cards.get(selectedSummary.id))
    : null;
  // Only same-page navigations (e.g. the server-rendered "Show more" fallback) reload
  // the results; leaving for an organization page should keep the list in place.
  const isLoadingResults =
    navigation.state === "loading" && navigation.location.pathname === location.pathname;
  const nextPageParams = new URLSearchParams(location.search);
  nextPageParams.set("page", String(visiblePages + 1));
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

    setView("map");
  }

  function handleOrganizationTypeChange(next: OrganizationType | "all") {
    const nextCandidates = getFilteredByOrganizationType(organizations ?? [], next);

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

    if (!isMobileViewport) {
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

  const pageClassName = enableLandingHero ? `${styles.page} ${styles.pageLanding}` : styles.page;
  const shellClassName = enableLandingHero
    ? `${styles.shell} ${styles.shellLanding}`
    : styles.shell;

  return (
    <main className={pageClassName}>
      <SiteHeader />
      {enableLandingHero ? (
        <div
          className={
            listExpanded ? `${styles.heroSlot} ${styles.heroSlotCollapsed}` : styles.heroSlot
          }
          inert={listExpanded}
        >
          <div className={styles.heroSlotInner}>
            <DiscoveryHero
              allOrganizations={organizations ?? []}
              onOpenGuide={enableFirstRunGuide ? onboarding.open : undefined}
              filters={filters}
              filterActions={{
                ...filterActions,
                setLocationFilter: handleLocationChange,
                setOrganizationType: handleOrganizationTypeChange,
              }}
            />
          </div>
        </div>
      ) : null}
      <div className={shellClassName}>
        <div className={getPaneClassName(view === "map")}>
          <ResultsPanel
            resultSet={{
              allOrganizations: organizations ?? [],
              directorySize: organizations?.length ?? initialView.directorySize,
              organizationsCount: discoveryView
                ? discoveryView.organizations.length
                : initialView.organizationsCount,
              pagination: {
                hasMore: resultsPage.hasMore,
                nextPageHref: `${location.pathname}?${nextPageParams}`,
                // Before the index loads, the link falls back to a server-rendered page.
                onShowMore: discoveryView
                  ? () => setPageState({ filtersKey, pages: visiblePages + 1 })
                  : undefined,
              },
              results: visibleResults,
            }}
            hideControls={enableLandingHero}
            isLoading={isLoadingResults}
            onMobileViewToggle={toggleMobileView}
            onOpenGuide={enableFirstRunGuide ? onboarding.open : undefined}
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
            view={view}
          />
        </div>
        <div className={getPaneClassName(view === "list")}>
          <DiscoveryMapPane
            autoFitMapToResults={autoFitMapToResults}
            focus={visibleFocus}
            mapCenter={locationConfig.center}
            mapZoom={locationConfig.zoom}
            expanded={listExpanded}
            onCloseSelection={() => setFocus({ type: "none" })}
            onToggleExpanded={
              enableLandingHero ? () => setListExpanded((value) => !value) : undefined
            }
            onSelect={handleSelect}
            organizations={sorted}
            selectedOrganization={selected}
            shouldMountMap={shouldMountMap}
          />
        </div>
      </div>
      {view === "map" ? (
        <div className={styles.mapBackButton}>
          <MobileViewToggle onToggle={toggleMobileView} view={view} />
        </div>
      ) : null}
      {onboarding.isOpen ? <DiscoveryOnboarding onDismiss={onboarding.dismiss} /> : null}
    </main>
  );
}
