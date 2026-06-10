import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "~/components/ui/site-header";
import { getCity } from "~/lib/organizations/cities";
import type { CategoryKey, LocationFilter, OrganizationSummary } from "~/lib/organizations/types";
import { DiscoveryMap } from "./discovery-map";
import { ResultsPanel } from "./results-panel";
import * as styles from "./discovery-shell.css";

export function DiscoveryShell({ organizations, isAuthenticated }: { organizations: OrganizationSummary[]; isAuthenticated: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [locationFilter, setLocationFilter] = useState<LocationFilter>({ type: "city", city: "Lisbon" });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return organizations.filter((organization) => {
      const cityMatches = organization.city === locationFilter.city;
      const neighborhoodMatches = locationFilter.type === "neighborhood"
        ? organization.neighborhood === locationFilter.neighborhood
        : true;
      const categoryMatches = category === "all" || organization.primaryCategory === category;
      const text = [organization.name, organization.neighborhood, organization.shortDescription, ...organization.categories].join(" ").toLowerCase();
      return cityMatches && neighborhoodMatches && categoryMatches && (!normalized || text.includes(normalized));
    });
  }, [category, locationFilter, organizations, query]);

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
    if (cityChanged) { setQuery(""); setCategory("all"); }
  }

  return <main className={styles.page}>
    <SiteHeader mode="discovery" />
    <div className={styles.shell}>
      <ResultsPanel organizations={filtered} allOrganizations={organizations} query={query} category={category} locationFilter={locationFilter} onQueryChange={setQuery} onCategoryChange={setCategory} onLocationChange={handleLocationChange} onSelect={setSelectedSlug} isAuthenticated={isAuthenticated} />
      <DiscoveryMap organizations={filtered} selectedOrganization={selected} onSelect={setSelectedSlug} mapCenter={cityConfig.center} mapZoom={cityConfig.zoom} />
    </div>
  </main>;
}
