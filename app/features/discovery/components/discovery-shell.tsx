import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "~/components/ui/site-header";
import { cities, getCity, type CityKey } from "~/lib/organizations/cities";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";
import { DiscoveryMap } from "./discovery-map";
import { ResultsPanel } from "./results-panel";
import * as styles from "./discovery-shell.css";

export function DiscoveryShell({ organizations, isAuthenticated }: { organizations: OrganizationSummary[]; isAuthenticated: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [city, setCity] = useState<CityKey>("Lisbon");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return organizations.filter((organization) => {
      const cityMatches = organization.city === city;
      const categoryMatches = category === "all" || organization.primaryCategory === category;
      const text = [organization.name, organization.neighborhood, organization.shortDescription, ...organization.categories].join(" ").toLowerCase();
      return cityMatches && categoryMatches && (!normalized || text.includes(normalized));
    });
  }, [category, city, organizations, query]);

  useEffect(() => {
    setSelectedSlug(filtered[0]?.slug ?? null);
  }, [city]);

  useEffect(() => {
    if (!filtered.some((item) => item.slug === selectedSlug)) setSelectedSlug(filtered[0]?.slug ?? null);
  }, [filtered, selectedSlug]);

  const selected = organizations.find((item) => item.slug === selectedSlug) ?? null;
  const cityConfig = getCity(city);

  return <main className={styles.page}>
    <SiteHeader mode="discovery" />
    <div className={styles.shell}>
      <ResultsPanel organizations={filtered} query={query} category={category} city={city} onQueryChange={setQuery} onCategoryChange={setCategory} onCityChange={(c) => { setCity(c); setQuery(""); setCategory("all"); }} onSelect={setSelectedSlug} isAuthenticated={isAuthenticated} />
      <DiscoveryMap organizations={filtered} selectedOrganization={selected} onSelect={setSelectedSlug} mapCenter={cityConfig.center} mapZoom={cityConfig.zoom} />
    </div>
  </main>;
}
