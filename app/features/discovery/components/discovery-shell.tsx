import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useLocation, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { composeDiscoveryView } from "~/lib/discovery/discovery-view";
import {
  indexEntriesToSummaries,
  mergeDiscoveryCard,
  mergeResultItemCards,
} from "~/lib/discovery/index-summaries";
import { getMappableUmbrellaIds, resolveMapFocus } from "~/lib/discovery/map-focus";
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
import { ExpandListToggle } from "./expand-list-toggle";
import { MobileMapSheet } from "./mobile-map-sheet";
import { ResultsPanel } from "./results-panel";
import { useDirectorySearch } from "../hooks/use-directory-search";
import { useDiscoveryCards } from "../hooks/use-discovery-cards";
import { useDiscoveryFilters } from "../hooks/use-discovery-filters";
import { useDiscoveryIndex } from "../hooks/use-discovery-index";
import { useDiscoveryOnboarding } from "../hooks/use-discovery-onboarding";
import { useResultsScrollReset } from "../hooks/use-results-scroll-reset";

import type { DiscoveryMapFocus, DiscoveryPayload } from "~/lib/discovery/types";
import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type { CategoryKey, LocationFilter, OrganizationType } from "~/lib/organizations/types";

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
  // A link to an umbrella's members opens the map, which is a sheet on phones.
  const opensOnMap = discovery.focus.type === "umbrella";
  const [mapSheetOpen, setMapSheetOpen] = useState(opensOnMap);
  // Once opened, the mobile map stays mounted so reopening the sheet is instant.
  const [mapSheetRequested, setMapSheetRequested] = useState(opensOnMap);
  const closeMapSheet = useCallback(() => setMapSheetOpen(false), []);
  const [listExpanded, setListExpanded] = useState(false);
  const onboarding = useDiscoveryOnboarding(enableFirstRunGuide);
  const { actions: filterActions, filters } = useDiscoveryFilters(discovery.filters, {
    // The linked members are in the URL's region, not necessarily the saved one.
    restoreStoredLocation: !opensOnMap,
  });
  const [focus, setFocus] = useState<DiscoveryMapFocus>(discovery.focus);
  const {
    category,
    locationFilter,
    organizationLegalForm,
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
  useResultsScrollReset(filtersKey, enableLandingHero);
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
  const visibleFocus = resolveMapFocus(focus, sorted);
  const mappableUmbrellaIds = useMemo(() => getMappableUmbrellaIds(sorted), [sorted]);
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
    isMobileViewport,
    mobileMapRequested: mapSheetRequested,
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

    openMapSheet();
  }

  function handleOrganizationTypeChange(next: OrganizationType | "all") {
    const nextCandidates = getFilteredByOrganizationType(organizations ?? [], next);

    filterActions.setOrganizationType(next);
    if (next === "initiative") {
      const initialSlug = getInitialSelectedSlug(nextCandidates);
      setFocus(initialSlug ? { type: "space", slug: initialSlug } : { type: "none" });
      setMapSheetOpen(false);

      return;
    }

    const firstSlug = getFirstMappableSlug(nextCandidates);
    setFocus(firstSlug ? { type: "space", slug: firstSlug } : { type: "none" });
  }

  function handleFocus(nextFocus: DiscoveryMapFocus) {
    setFocus(nextFocus);

    // Clearing a focus from the list shouldn't pop the map open on phones.
    if (!isMobileViewport || nextFocus.type === "none") {
      return;
    }

    openMapSheet();
  }

  function openMapSheet() {
    setMapSheetRequested(true);
    setMapSheetOpen(true);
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
      {enableLandingHero ? (
        <ExpandListToggle
          expanded={listExpanded}
          onToggle={() => setListExpanded((value) => !value)}
        />
      ) : null}
      <div className={shellClassName}>
        <div className={styles.paneWrapper}>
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
            onOpenGuide={enableFirstRunGuide ? onboarding.open : undefined}
            filters={filters}
            filterActions={{
              ...filterActions,
              setLocationFilter: handleLocationChange,
              setOrganizationType: handleOrganizationTypeChange,
            }}
            selection={{
              focus: visibleFocus,
              mappableUmbrellaIds,
              onFocus: handleFocus,
              onSelect: handleSelect,
            }}
            viewer={{ isAuthenticated, savedSlugs }}
          />
        </div>
        <MobileMapSheet
          isMobileViewport={isMobileViewport}
          onClose={closeMapSheet}
          onOpen={openMapSheet}
          open={mapSheetOpen}
        >
          <DiscoveryMapPane
            autoFitMapToResults={autoFitMapToResults}
            focus={visibleFocus}
            mapCenter={locationConfig.center}
            mapZoom={locationConfig.zoom}
            onCloseSelection={() => setFocus({ type: "none" })}
            onSelect={handleSelect}
            organizations={sorted}
            selectedOrganization={selected}
            shouldMountMap={shouldMountMap}
          />
        </MobileMapSheet>
      </div>
      {onboarding.isOpen ? <DiscoveryOnboarding onDismiss={onboarding.dismiss} /> : null}
    </main>
  );
}
