import { getCityRegionKey } from "~/lib/organizations/cities";

import type { DiscoveryMapFocus } from "./types";
import type { OrganizationSummary } from "~/lib/organizations/types";

/**
 * The focus the map should show for the current results, or none when what it
 * points at is filtered out. An umbrella focus takes its members from the
 * entries that match the filters now, not from the click: filters may change
 * while it is focused, and a linked focus arrives before the index does.
 */
export function resolveMapFocus(
  focus: DiscoveryMapFocus,
  organizations: OrganizationSummary[],
): DiscoveryMapFocus {
  if (focus.type === "none") {
    return focus;
  }

  if (focus.type === "space") {
    return organizations.some((organization) => organization.slug === focus.slug)
      ? focus
      : { type: "none" };
  }

  const childSlugs = organizations
    .filter((organization) => organization.umbrella?.id === focus.umbrellaId)
    .map((organization) => organization.slug);

  return childSlugs.length > 0 ? { ...focus, childSlugs } : { type: "none" };
}

/** Umbrellas with at least one member among `organizations` that has a map pin. */
export function getMappableUmbrellaIds(organizations: OrganizationSummary[]) {
  return new Set(
    organizations.flatMap((organization) =>
      organization.umbrella && organization.location ? [organization.umbrella.id] : [],
    ),
  );
}

/** Query parameter that opens discovery with one umbrella's members on the map. */
export const mapUmbrellaParam = "mapUmbrella";

/**
 * The discovery query string that shows an umbrella's members on the map, or
 * null when none can be mapped. Discovery shows one region at a time, so it
 * picks the region with the most mapped members.
 */
export function getUmbrellaMapSearch(umbrellaSlug: string, members: OrganizationSummary[]) {
  const counts = new Map<string, number>();

  for (const member of members) {
    const region = member.location ? getCityRegionKey(member.city) : undefined;

    if (region) {
      counts.set(region, (counts.get(region) ?? 0) + 1);
    }
  }

  const [region] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [];

  return region
    ? `?${new URLSearchParams({ region, [mapUmbrellaParam]: umbrellaSlug }).toString()}`
    : null;
}

/** The focus a `mapUmbrella` link asks for; members are filled in once filtered. */
export function getLinkedUmbrellaFocus(
  umbrellaSlug: string | null,
  organizations: OrganizationSummary[],
): DiscoveryMapFocus {
  const umbrella = umbrellaSlug
    ? organizations.find(
        (organization) => organization.isUmbrella && organization.slug === umbrellaSlug,
      )
    : undefined;

  return umbrella
    ? { type: "umbrella", umbrellaId: umbrella.id, umbrellaName: umbrella.name, childSlugs: [] }
    : { type: "none" };
}
