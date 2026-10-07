import { listOrganizations } from "~/lib/organizations/organizations";

import { organizationMatchesLocationFilter } from "./location-filtering";
import { composeDiscoveryResults, getInitialDiscoveryFocus } from "./result-composition";
import { matchesDiscoveryQuery } from "./search-intent";

import type { DiscoveryFilters, DiscoveryPayload } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationSummary } from "~/lib/organizations/types";

function organizationMatchesLegalForm(organization: OrganizationSummary, filter: DiscoveryFilters) {
  if (filter.organizationLegalForm === "all") {
    return true;
  }

  if (filter.organizationLegalForm === "not_specified") {
    return organization.organizationLegalForm === null;
  }

  return organization.organizationLegalForm === filter.organizationLegalForm;
}

function organizationMatchesUmbrellaStructure(
  organization: OrganizationSummary,
  filters: DiscoveryFilters,
) {
  if (filters.umbrellaStructure === "all") {
    return true;
  }

  if (filters.umbrellaStructure === "umbrella_only") {
    return organization.isUmbrella || organization.organizationType === "umbrella_organization";
  }

  if (filters.umbrellaStructure === "part_of_umbrella") {
    return organization.umbrella !== null;
  }

  return !organization.isUmbrella && organization.umbrella === null;
}

function organizationMatchesPublicPosition(
  organization: OrganizationSummary,
  filters: DiscoveryFilters,
) {
  if (filters.publicPositionStatus === "all") {
    return true;
  }

  if (filters.publicPositionStatus === "undisclosed") {
    return organization.publicPositionStatus === null;
  }

  return organization.publicPositionStatus === filters.publicPositionStatus;
}

function organizationMatchesReligiousAffiliation(
  organization: OrganizationSummary,
  filters: DiscoveryFilters,
) {
  if (filters.religiousAffiliationStatus === "all") {
    return true;
  }

  if (filters.religiousAffiliationStatus === "undisclosed") {
    return organization.religiousAffiliationStatus === null;
  }

  return organization.religiousAffiliationStatus === filters.religiousAffiliationStatus;
}

function organizationMatchesFilters(organization: OrganizationSummary, filters: DiscoveryFilters) {
  if (!organizationMatchesLocationFilter(organization, filters.locationFilter)) {
    return false;
  }

  if (filters.category !== "all" && organization.primaryCategory !== filters.category) {
    return false;
  }

  if (!organizationMatchesLegalForm(organization, filters)) {
    return false;
  }

  if (filters.organizationType !== "all" && organization.organizationType !== filters.organizationType) {
    return false;
  }

  if (!organizationMatchesUmbrellaStructure(organization, filters)) {
    return false;
  }

  if (!organizationMatchesPublicPosition(organization, filters)) {
    return false;
  }

  if (!organizationMatchesReligiousAffiliation(organization, filters)) {
    return false;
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
  admin?: SupabaseClient,
): Promise<DiscoveryPayload> {
  const organizations = await listOrganizations(supabase, {}, admin);
  const filteredOrganizations = organizations.filter((organization) =>
    organizationMatchesFilters(organization, filters),
  );
  const { intent, results } = composeDiscoveryResults({
    groupAllUmbrellas: filters.umbrellaStructure === "part_of_umbrella",
    locationFilter: filters.locationFilter,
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
