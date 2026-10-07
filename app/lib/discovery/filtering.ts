import { organizationMatchesLocationFilter } from "./location-filtering";
import { matchesNormalizedDiscoveryQuery, normalizedDiscoveryText } from "./search-intent";

import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "./types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationSummary,
  OrganizationType,
} from "~/lib/organizations/types";

function organizationMatchesCategory(
  organization: OrganizationSummary,
  category: CategoryKey | "all",
) {
  if (category === "all") {
    return true;
  }

  return organization.primaryCategory === category;
}

function organizationMatchesLegalForm(
  organization: OrganizationSummary,
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter,
) {
  if (organizationLegalForm === "all") {
    return true;
  }

  if (organizationLegalForm === "not_specified") {
    return organization.organizationLegalForm === null;
  }

  return organization.organizationLegalForm === organizationLegalForm;
}

function organizationMatchesType(
  organization: OrganizationSummary,
  organizationType: OrganizationType | "all",
) {
  if (organizationType === "all") {
    return true;
  }

  return organization.organizationType === organizationType;
}

function organizationMatchesUmbrellaStructure(
  organization: OrganizationSummary,
  umbrellaStructure: "all" | "independent" | "part_of_umbrella" | "umbrella_only",
) {
  if (umbrellaStructure === "all") {
    return true;
  }

  if (umbrellaStructure === "umbrella_only") {
    return organization.isUmbrella || organization.organizationType === "umbrella_organization";
  }

  if (umbrellaStructure === "part_of_umbrella") {
    return organization.umbrella !== null;
  }

  return !organization.isUmbrella && organization.umbrella === null;
}

function organizationMatchesPublicPosition(
  organization: OrganizationSummary,
  publicPositionStatus: DiscoveryPublicPositionFilter,
) {
  if (publicPositionStatus === "all") {
    return true;
  }

  if (publicPositionStatus === "undisclosed") {
    return organization.publicPositionStatus === null;
  }

  return organization.publicPositionStatus === publicPositionStatus;
}

function organizationMatchesReligiousAffiliation(
  organization: OrganizationSummary,
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter,
) {
  if (religiousAffiliationStatus === "all") {
    return true;
  }

  if (religiousAffiliationStatus === "undisclosed") {
    return organization.religiousAffiliationStatus === null;
  }

  return organization.religiousAffiliationStatus === religiousAffiliationStatus;
}

// Summaries are stable while filters change, so normalize their text once.
const normalizedSearchTextCache = new WeakMap<OrganizationSummary, string>();

function getNormalizedSearchText(organization: OrganizationSummary) {
  const cached = normalizedSearchTextCache.get(organization);

  if (cached !== undefined) {
    return cached;
  }

  const umbrella = organization.umbrella;
  const text = normalizedDiscoveryText(
    [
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
      .join(" "),
  );

  normalizedSearchTextCache.set(organization, text);

  return text;
}

function organizationMatchesQuery(organization: OrganizationSummary, normalizedQuery: string) {
  if (!normalizedQuery) {
    return true;
  }

  return matchesNormalizedDiscoveryQuery(getNormalizedSearchText(organization), normalizedQuery);
}

export function organizationMatchesFilters({
  category,
  locationFilter,
  matchingIds,
  normalizedQuery,
  organization,
  organizationLegalForm,
  organizationType,
  publicPositionStatus,
  religiousAffiliationStatus,
  umbrellaStructure,
}: {
  category: CategoryKey | "all";
  locationFilter: LocationFilter;
  /**
   * Ids matched by server search for the current query. When given, it
   * replaces client-side text matching, which needs descriptions the index
   * does not carry.
   */
  matchingIds?: ReadonlySet<string> | null;
  normalizedQuery: string;
  organization: OrganizationSummary;
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  organizationType: OrganizationType | "all";
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  umbrellaStructure: "all" | "independent" | "part_of_umbrella" | "umbrella_only";
}) {
  if (!organizationMatchesLocationFilter(organization, locationFilter)) {
    return false;
  }

  if (!organizationMatchesCategory(organization, category)) {
    return false;
  }

  if (!organizationMatchesLegalForm(organization, organizationLegalForm)) {
    return false;
  }

  if (!organizationMatchesUmbrellaStructure(organization, umbrellaStructure)) {
    return false;
  }

  if (!organizationMatchesPublicPosition(organization, publicPositionStatus)) {
    return false;
  }

  if (!organizationMatchesReligiousAffiliation(organization, religiousAffiliationStatus)) {
    return false;
  }

  const matchesQuery =
    matchingIds && normalizedQuery
      ? matchingIds.has(organization.id)
      : organizationMatchesQuery(organization, normalizedQuery);

  if (!matchesQuery) {
    return false;
  }

  if (!organizationMatchesType(organization, organizationType)) {
    return false;
  }

  return true;
}
