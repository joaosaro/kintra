import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { readStoredLocationFilter } from "~/features/discovery/components/discovery-filtering";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { LocationFilterChip } from "~/features/discovery/components/location-filter-chip";
import { MobileMapSheet } from "~/features/discovery/components/mobile-map-sheet";
import { OrganizationCard } from "~/features/discovery/components/organization-card";
import { useSavedSlugs } from "~/features/discovery/hooks/use-saved-slugs";
import { resolveMapFocus } from "~/lib/discovery/map-focus";
import { filterMemberSpaces, hasMemberIn } from "~/lib/organizations/filter-member-spaces";
import { getPlace, groupByLocation } from "~/lib/organizations/group-by-location";
import {
  getCityLabel,
  getLocationLabel,
  getShortLocationLabel,
} from "~/lib/organizations/location-labels";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import * as styles from "./umbrella-profile.css";

import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { LocationFilter, OrganizationDetail } from "~/lib/organizations/types";

const noUmbrellas: ReadonlySet<string> = new Set();

/** An umbrella's member spaces as a list beside a map of the same entries. */
export function UmbrellaSpacesBrowser({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const hydrated = useHydrated();
  const isMobileViewport = useIsMobileViewport();
  const viewer = useSavedSlugs();
  const members = organization.childSpaces;
  const [query, setQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<LocationFilter | null>(null);
  const [focus, setFocus] = useState<DiscoveryMapFocus>({ type: "none" });
  const [mapSheetOpen, setMapSheetOpen] = useState(false);
  // Once opened, the mobile map stays mounted so reopening the sheet is instant.
  const [mapSheetRequested, setMapSheetRequested] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const places = useMemo(() => members.map(getPlace), [members]);
  const hasSeveralPlaces =
    new Set(places.map((place) => `${place.city}|${place.neighborhood}`)).size > 1;
  const visible = useMemo(
    () => filterMemberSpaces(members, { locationFilter, query: deferredQuery }),
    [deferredQuery, locationFilter, members],
  );
  const regions = useMemo(() => groupByLocation(visible), [visible]);
  const visibleFocus = resolveMapFocus(focus, visible);
  const selected =
    visibleFocus.type === "space"
      ? (visible.find((member) => member.slug === visibleFocus.slug) ?? null)
      : null;

  // Start on the place picked on the landing page, if there are members there.
  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const stored = readStoredLocationFilter(window.localStorage);

      if (stored && hasMemberIn(members, stored)) {
        setLocationFilter(stored);
      }
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [members]);

  function openMapSheet() {
    setMapSheetRequested(true);
    setMapSheetOpen(true);
  }

  const closeMapSheet = useCallback(() => setMapSheetOpen(false), []);

  function handleSelect(slug: string) {
    setFocus({ type: "space", slug });

    if (isMobileViewport) {
      openMapSheet();
    }
  }

  function showEverything() {
    setQuery("");
    setLocationFilter(null);
  }

  if (members.length === 0) {
    return <p className={styles.empty}>{t("No local spaces linked yet.")}</p>;
  }

  return (
    <div className={styles.browser}>
      <section className={styles.listPane} aria-label={t("Local spaces")}>
        <div className={styles.listHeader}>
          <div className={styles.listTitle}>
            <h2>{t("Local spaces")}</h2>
            <span role="status">
              {t(visible.length === 1 ? "{{count}} local space" : "{{count}} local spaces", {
                count: visible.length,
              })}
            </span>
          </div>
          <div className={styles.filters}>
            <input
              className={styles.search}
              type="search"
              value={query}
              aria-label={t("Search by name or place")}
              placeholder={t("Search by name or place")}
              onChange={(event) => setQuery(event.target.value)}
            />
            {hasSeveralPlaces ? (
              <LocationFilterChip
                locationFilter={locationFilter}
                allOrganizations={places}
                onLocationChange={setLocationFilter}
                onShowAll={() => setLocationFilter(null)}
              />
            ) : null}
          </div>
        </div>
        <div className={styles.list}>
          {visible.length === 0 ? (
            <p className={styles.empty}>
              {t("No local spaces match.")}{" "}
              <button type="button" className={styles.showAll} onClick={showEverything}>
                {t("Show all places")}
              </button>
            </p>
          ) : null}
          {regions.map(({ region, cities }) => (
            <section key={region ?? "other"} className={styles.region}>
              <h3>
                {region
                  ? getShortLocationLabel(getLocationLabel({ type: "region", region }, t))
                  : t("Other places")}
              </h3>
              {cities.map(({ city, spaces, neighborhoods }) => (
                <div key={city} className={styles.group}>
                  <h4>{getCityLabel(city, t)}</h4>
                  {[{ neighborhood: "", spaces }, ...neighborhoods].map((group) => (
                    <div key={group.neighborhood} className={styles.group}>
                      {group.neighborhood ? <h5>{group.neighborhood}</h5> : null}
                      {group.spaces.map((space) => (
                        <OrganizationCard
                          key={space.slug}
                          isInitiativeMode={false}
                          // The page already says which umbrella these belong to.
                          item={{
                            type: "space",
                            organization: { ...space, umbrella: null },
                            umbrellaContext: null,
                            rankReason: "filter_match",
                            isExplicitUmbrellaMatch: false,
                          }}
                          selection={{
                            focus: visibleFocus,
                            mappableUmbrellaIds: noUmbrellas,
                            onFocus: setFocus,
                            onSelect: handleSelect,
                          }}
                          viewer={viewer}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      </section>
      <MobileMapSheet
        isMobileViewport={isMobileViewport}
        onClose={closeMapSheet}
        onOpen={openMapSheet}
        open={mapSheetOpen}
      >
        {hydrated && (!isMobileViewport || mapSheetRequested) ? (
          <DiscoveryMap
            label={t("Map of {{name}} spaces", { name: organization.name })}
            hideSave
            organizations={visible}
            selectedOrganization={selected}
            focus={visibleFocus}
            onSelect={handleSelect}
            onCloseSelection={() => setFocus({ type: "none" })}
          />
        ) : null}
      </MobileMapSheet>
    </div>
  );
}
