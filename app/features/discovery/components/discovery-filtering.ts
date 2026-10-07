import { organizationMatchesLocationFilter } from "~/lib/discovery/location-filtering";
import { matchesDiscoveryQuery } from "~/lib/discovery/search-intent";
import { cities, getCity, getLocationRegion, locationRegions } from "~/lib/organizations/cities";

import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationSummary,
  OrganizationType,
} from "~/lib/organizations/types";

const locationFilterStorageKey = "kintra.discovery.locationFilter.v2";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isKnownRegion(region: unknown): region is string {
  if (typeof region !== "string") {
    return false;
  }

  return locationRegions.some((item) => item.key === region);
}

function isKnownCity(city: unknown): city is string {
  if (typeof city !== "string") {
    return false;
  }

  return cities.some((item) => item.key === city);
}

function parseStoredLocationFilter(value: unknown): LocationFilter | null {
  if (!isRecord(value)) {
    return null;
  }

  if (value.type === "region" && isKnownRegion(value.region)) {
    return { type: "region", region: value.region };
  }

  if (value.type === "city" && isKnownCity(value.city)) {
    return { type: "city", city: value.city };
  }

  if (value.type !== "neighborhood") {
    return null;
  }

  if (!isKnownCity(value.city)) {
    return null;
  }

  if (typeof value.neighborhood !== "string") {
    return null;
  }

  return {
    type: "neighborhood",
    city: value.city,
    neighborhood: value.neighborhood,
  };
}

export function readStoredLocationFilter(storage: Storage) {
  try {
    const serialized = storage.getItem(locationFilterStorageKey);

    if (!serialized) {
      return null;
    }

    const parsed = JSON.parse(serialized) as unknown;
    const locationFilter = parseStoredLocationFilter(parsed);

    if (!locationFilter) {
      storage.removeItem(locationFilterStorageKey);
    }

    return locationFilter;
  } catch {
    return null;
  }
}

export function writeStoredLocationFilter(storage: Storage, locationFilter: LocationFilter) {
  try {
    storage.setItem(locationFilterStorageKey, JSON.stringify(locationFilter));
  } catch {
    // Persisting the last location is optional; browsing should continue.
  }
}

export function getFirstMappableSlug(organizations: OrganizationSummary[]) {
  const organization = organizations.find((item) => item.location);

  if (!organization) {
    return null;
  }

  return organization.slug;
}

export function organizationMatchesLocation(
  organization: OrganizationSummary,
  locationFilter: LocationFilter,
) {
  return organizationMatchesLocationFilter(organization, locationFilter);
}

export function getLocationScopeKey(locationFilter: LocationFilter) {
  if (locationFilter.type === "region") {
    return locationFilter.region;
  }

  return locationFilter.city;
}

export function getInitialSelectedSlug(organizations: OrganizationSummary[]) {
  const organization = organizations.find((item) => item.organizationType === "initiative");

  if (!organization) {
    return null;
  }

  return organization.slug;
}

export function getVisibleSelectedSlug({
  filtered,
  isInitiativeMode,
  selectedSlug,
}: {
  filtered: OrganizationSummary[];
  isInitiativeMode: boolean;
  selectedSlug: string | null;
}) {
  if (selectedSlug === null) {
    return null;
  }

  const selectedStillVisible = filtered.some((item) => item.slug === selectedSlug);

  if (selectedStillVisible) {
    return selectedSlug;
  }

  if (isInitiativeMode) {
    const firstFiltered = filtered[0];

    if (!firstFiltered) {
      return null;
    }

    return firstFiltered.slug;
  }

  return getFirstMappableSlug(filtered);
}

export function getFilteredByOrganizationType(
  organizations: OrganizationSummary[],
  organizationType: OrganizationType | "all",
) {
  if (organizationType === "all") {
    return organizations;
  }

  return organizations.filter((organization) => organization.organizationType === organizationType);
}

export function getLocationConfig(locationFilter: LocationFilter) {
  if (locationFilter.type === "region") {
    return getLocationRegion(locationFilter.region);
  }

  return getCity(locationFilter.city);
}

export function shouldShowMap({
  hydrated,
  isMobileViewport,
  view,
}: {
  hydrated: boolean;
  isInitiativeMode: boolean;
  isMobileViewport: boolean;
  view: "list" | "map";
}) {
  if (!hydrated) {
    return false;
  }

  if (!isMobileViewport) {
    return true;
  }

  return view === "map";
}

export function getSelectedOrganization(
  organizations: OrganizationSummary[],
  visibleSelectedSlug: string | null,
) {
  const selected = organizations.find((item) => item.slug === visibleSelectedSlug);

  if (!selected) {
    return null;
  }

  return selected;
}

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

function organizationMatchesQuery(organization: OrganizationSummary, normalizedQuery: string) {
  if (!normalizedQuery) {
    return true;
  }

  const umbrella = organization.umbrella;
  const text = [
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
    .join(" ")
    .toLowerCase();

  return matchesDiscoveryQuery(text, normalizedQuery);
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
  if (!organizationMatchesLocation(organization, locationFilter)) {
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
