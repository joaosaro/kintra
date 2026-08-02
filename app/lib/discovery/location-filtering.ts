import { getCityRegionKey, lisbonMetropolitanArea } from "~/lib/organizations/cities";

import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

export const defaultLocationFilter: LocationFilter = {
  type: "region",
  region: lisbonMetropolitanArea,
};

export function organizationMatchesLocationFilter(
  organization: OrganizationSummary,
  locationFilter: LocationFilter,
) {
  if (locationFilter.type === "region") {
    return getCityRegionKey(organization.city) === locationFilter.region;
  }

  if (organization.city !== locationFilter.city) {
    return false;
  }

  if (locationFilter.type !== "neighborhood") {
    return true;
  }

  return organization.neighborhood === locationFilter.neighborhood;
}
