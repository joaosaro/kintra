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
        organization.shortDescription,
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

  const visibleSelectedSlug =
    selectedSlug !== null && !filtered.some((item) => item.slug === selectedSlug)
      ? getFirstMappableSlug(filtered)
      : selectedSlug;
  const selected = organizations.find((item) => item.slug === visibleSelectedSlug) ?? null;
  const cityConfig = getCity(locationFilter.city as Parameters<typeof getCity>[0]);
  const shouldMountMap = hydrated && (!isMobileViewport || view === "map");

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
    if (isMobileViewport) {
      setView("map");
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
            onOrganizationTypeChange={setOrganizationType}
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
          {shouldMountMap ? (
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
        className={styles.toggleButton}
        onClick={() => setView((v) => (v === "list" ? "map" : "list"))}
      >
        <Icon name={view === "list" ? "map-pin" : "grid"} />
        {view === "list" ? t("Map") : t("List")}
      </button>
    </main>
  );
}
