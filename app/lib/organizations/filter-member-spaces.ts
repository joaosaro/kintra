import { organizationMatchesLocationFilter } from "~/lib/discovery/location-filtering";
import { matchesDiscoveryQuery, normalizedDiscoveryText } from "~/lib/discovery/search-intent";

import { getPlace } from "./group-by-location";

import type { LocationFilter, OrganizationSummary } from "./types";

/** Whether any member is in `locationFilter`, by its place in Kintrae's own list. */
export function hasMemberIn(members: OrganizationSummary[], locationFilter: LocationFilter) {
  return members.some((member) =>
    organizationMatchesLocationFilter(getPlace(member), locationFilter),
  );
}

/** An umbrella's members matching a place (null is everywhere) and a name or place search. */
export function filterMemberSpaces(
  members: OrganizationSummary[],
  { locationFilter, query }: { locationFilter: LocationFilter | null; query: string },
) {
  return members.filter((member) => {
    const place = getPlace(member);

    if (locationFilter && !organizationMatchesLocationFilter(place, locationFilter)) {
      return false;
    }

    return matchesDiscoveryQuery(
      normalizedDiscoveryText(
        [member.name, member.acronym, member.neighborhood, member.city, place.neighborhood].join(
          " ",
        ),
      ),
      query,
    );
  });
}
