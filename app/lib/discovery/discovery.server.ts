import { getCityRegionKey } from "~/lib/organizations/cities";
import { listOrganizations } from "~/lib/organizations/organizations";

import { composeDiscoveryResults, getInitialDiscoveryFocus } from "./result-composition";
import { matchesDiscoveryQuery } from "./search-intent";

import type { DiscoveryFilters, DiscoveryPayload } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationSummary } from "~/lib/organizations/types";

function organizationMatchesLocation(organization: OrganizationSummary, filters: DiscoveryFilters) {
  const { locationFilter } = filters;

  if (locationFilter.type === "region") {
    return getCityRegionKey(organization.city) === locationFilter.region;
  }

  if (organization.city !== locationFilter.city) {
    return false;
  }

  if (locationFilter.type === "neighborhood") {
    return organization.neighborhood === locationFilter.neighborhood;
  }

  return true;
}

function organizationMatchesFilters(organization: OrganizationSummary, filters: DiscoveryFilters) {
  if (!organizationMatchesLocation(organization, filters)) {
    return false;
  }

  if (filters.category !== "all" && organization.primaryCategory !== filters.category) {
    return false;
  }

  if (
    filters.organizationLegalForm !== "all" &&
    organization.organizationLegalForm !== filters.organizationLegalForm
  ) {
    return false;
  }

  if (
    filters.organizationType !== "all" &&
    organization.organizationType !== filters.organizationType
  ) {
    return organization.isUmbrella && Boolean(filters.query);
  }

  if (filters.query.trim()) {
    const umbrella = organization.umbrella;
    const searchText = [
      organization.name,
      organization.acronym,
      organization.neighborhood,
      organization.description,
      organization.city,
      ...organization.categories,
      umbrella?.name,
      umbrella?.acronym,
      umbrella?.description,
      ...(umbrella?.aliases ?? []),
    ]
      .filter(Boolean)
      .join(" ");

    if (!matchesDiscoveryQuery(searchText, filters.query)) {
      return false;
    }
  }

  return true;
}

export async function loadDiscovery(
  supabase: SupabaseClient,
  filters: DiscoveryFilters,
): Promise<DiscoveryPayload> {
  const organizations = await listOrganizations(supabase);
  const filteredOrganizations = organizations.filter((organization) =>
    organizationMatchesFilters(organization, filters),
  );
  const { intent, results } = composeDiscoveryResults({
    organizations: filteredOrganizations,
    query: filters.query,
  });

  return {
    filters,
    intent,
    organizations,
    results,
    focus: getInitialDiscoveryFocus(results),
  };
}
