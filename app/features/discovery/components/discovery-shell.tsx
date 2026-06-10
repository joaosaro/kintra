import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/ui/site-header";
import { getCity } from "~/lib/organizations/cities";
import type { CategoryKey, LocationFilter, OrganizationSummary } from "~/lib/organizations/types";
import { DiscoveryMap, type ViewportBounds } from "./discovery-map";
import { ResultsPanel } from "./results-panel";
import * as styles from "./discovery-shell.css";

export function DiscoveryShell({ organizations, isAuthenticated }: { organizations: OrganizationSummary[]; isAuthenticated: boolean }) {
  const { t } = useTranslation();
  const [view, setView] = useState<"list" | "map">("list");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [locationFilter, setLocationFilter] = useState<LocationFilter>({ type: "city", city: "Lisbon" });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [viewportBounds, setViewportBounds] = useState<ViewportBounds | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return organizations.filter((organization) => {
      const locationMatches = !organization.location || (
        organization.city === locationFilter.city &&
        (locationFilter.type !== "neighborhood" || organization.neighborhood === locationFilter.neighborhood)
      );
      const categoryMatches = category === "all" || organization.primaryCategory === category;
      const text = [organization.name, organization.neighborhood, organization.shortDescription, ...organization.categories].join(" ").toLowerCase();
      const viewportMatches = !viewportBounds || !organization.location || (
        organization.location.longitude >= viewportBounds.west &&
        organization.location.longitude <= viewportBounds.east &&
        organization.location.latitude >= viewportBounds.south &&
        organization.location.latitude <= viewportBounds.north
      );
      return locationMatches && categoryMatches && viewportMatches && (!normalized || text.includes(normalized));
    });
  }, [category, locationFilter, organizations, query, viewportBounds]);

  useEffect(() => {
    setSelectedSlug(filtered[0]?.slug ?? null);
  }, [locationFilter.city]);

  useEffect(() => {
    if (!filtered.some((item) => item.slug === selectedSlug)) setSelectedSlug(filtered[0]?.slug ?? null);
  }, [filtered, selectedSlug]);

  const selected = organizations.find((item) => item.slug === selectedSlug) ?? null;
  const cityConfig = getCity(locationFilter.city as Parameters<typeof getCity>[0]);

  function handleLocationChange(next: LocationFilter) {
    const cityChanged = next.city !== locationFilter.city;
    setLocationFilter(next);
    if (cityChanged) { setQuery(""); setCategory("all"); setViewportBounds(null); }
  }

  return <main className={styles.page}>
    <SiteHeader mode="discovery" />
    <div className={styles.shell}>
      <div className={view === "map" ? `${styles.paneWrapper} ${styles.mobileHidden}` : styles.paneWrapper}>
        <ResultsPanel organizations={filtered} allOrganizations={organizations} query={query} category={category} locationFilter={locationFilter} onQueryChange={setQuery} onCategoryChange={setCategory} onLocationChange={handleLocationChange} onSelect={setSelectedSlug} isAuthenticated={isAuthenticated} />
      </div>
      <div className={view === "list" ? `${styles.paneWrapper} ${styles.mobileHidden}` : styles.paneWrapper}>
        <DiscoveryMap organizations={filtered} selectedOrganization={selected} onSelect={setSelectedSlug} onSearchArea={setViewportBounds} viewportActive={viewportBounds !== null} mapCenter={cityConfig.center} mapZoom={cityConfig.zoom} />
      </div>
    </div>
    <button type="button" className={styles.toggleButton} onClick={() => setView(v => v === "list" ? "map" : "list")}>
      <Icon name={view === "list" ? "map-pin" : "grid"} />
      {view === "list" ? t("Map") : t("List")}
    </button>
  </main>;
}
