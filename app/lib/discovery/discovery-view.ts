import { organizationMatchesFilters } from "./filtering";
import { composeDiscoveryResults } from "./result-composition";

import type { DiscoveryFilters, DiscoverySearchHit } from "./types";
import type { OrganizationSummary } from "~/lib/organizations/types";

export type DiscoverySearchMatches = {
  matchingIds: ReadonlySet<string>;
  searchRanks: ReadonlyMap<string, number>;
};

export function toSearchMatches(hits: DiscoverySearchHit[]): DiscoverySearchMatches {
  return {
    matchingIds: new Set(hits.map((hit) => hit.id)),
    searchRanks: new Map(hits.map((hit) => [hit.id, hit.rank])),
  };
}

/**
 * Filters, sorts, and composes the discovery results. Shared by the server
 * (first page) and the client (instant filtering over the index), so both
 * always agree. `search` is the server search result for the current query;
 * without it, text matching falls back to names and places on the client.
 */
export function composeDiscoveryView({
  filters,
  organizations,
  search,
}: {
  filters: DiscoveryFilters;
  organizations: OrganizationSummary[];
  search: DiscoverySearchMatches | null;
}) {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const matching = organizations
    .filter((organization) =>
      organizationMatchesFilters({
        category: filters.category,
        locationFilter: filters.locationFilter,
        matchingIds: search?.matchingIds ?? null,
        normalizedQuery,
        organization,
        organizationLegalForm: filters.organizationLegalForm,
        organizationType: filters.organizationType,
        publicPositionStatus: filters.publicPositionStatus,
        religiousAffiliationStatus: filters.religiousAffiliationStatus,
        umbrellaStructure: filters.umbrellaStructure,
      }),
    )
    .sort((left, right) => {
      const leftHasLocation = left.location ? 0 : 1;
      const rightHasLocation = right.location ? 0 : 1;

      return leftHasLocation - rightHasLocation || left.name.localeCompare(right.name);
    });
  const { results } = composeDiscoveryResults({
    groupAllUmbrellas: filters.umbrellaStructure === "part_of_umbrella",
    locationFilter: filters.locationFilter,
    organizations: matching,
    query: filters.query,
    searchRanks: search?.searchRanks,
  });

  return { organizations: matching, results };
}
