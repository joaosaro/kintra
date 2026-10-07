import { organizationMatchesLocationFilter } from "~/lib/discovery/location-filtering";
import { cities, getCity, getLocationRegion, locationRegions } from "~/lib/organizations/cities";

import type {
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

export { organizationMatchesFilters } from "~/lib/discovery/filtering";
