import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "~/components/ui/site-header";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";
import { DiscoveryMap } from "./discovery-map";
import { ResultsPanel } from "./results-panel";
import * as styles from "./discovery-shell.css";

export function DiscoveryShell({ organizations, isAuthenticated }: { organizations: OrganizationSummary[]; isAuthenticated: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(organizations[0]?.slug ?? null);
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return organizations.filter((organization) => {
      const categoryMatches = category === "all" || organization.primaryCategory === category;
      const text = [organization.name, organization.neighborhood, organization.shortDescription, ...organization.categories].join(" ").toLowerCase();
      return categoryMatches && (!normalized || text.includes(normalized));
    });
  }, [category, organizations, query]);
  useEffect(() => {
    if (!filtered.some((item) => item.slug === selectedSlug)) setSelectedSlug(filtered[0]?.slug ?? null);
  }, [filtered, selectedSlug]);
  const selected = organizations.find((item) => item.slug === selectedSlug) ?? null;
  return <main className={styles.page}>
    <SiteHeader mode="discovery" />
    <div className={styles.shell}>
      <ResultsPanel organizations={filtered} query={query} category={category} onQueryChange={setQuery} onCategoryChange={setCategory} onSelect={setSelectedSlug} isAuthenticated={isAuthenticated} />
      <DiscoveryMap organizations={organizations} selectedOrganization={selected} onSelect={setSelectedSlug} />
    </div>
  </main>;
}
