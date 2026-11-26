import type { DiscoveryMapFocus } from "./types";
import type { OrganizationSummary } from "~/lib/organizations/types";

/**
 * The focus the map should show for the current results, or none when what it
 * points at is filtered out. An umbrella focus takes its members from the
 * entries that match the filters now, not from the click: filters may change
 * while it is focused.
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
