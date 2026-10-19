import type { DiscoveryMapFocus, DiscoveryResultItem } from "./types";
import type { OrganizationSummary } from "~/lib/organizations/types";

/**
 * The focus the map should show for the current results, or none when what it
 * points at is filtered out. An umbrella focus takes its members from the group
 * as composed now, not from the click: server-rendered rows carry no members,
 * and filters may change while the group is focused.
 */
export function resolveMapFocus(
  focus: DiscoveryMapFocus,
  results: DiscoveryResultItem[],
  organizations: OrganizationSummary[],
): DiscoveryMapFocus {
  if (focus.type === "none") {
    return focus;
  }

  const visibleSlugs = new Set(organizations.map((organization) => organization.slug));

  if (focus.type === "space") {
    return visibleSlugs.has(focus.slug) ? focus : { type: "none" };
  }

  const group = results.find(
    (item) => item.type === "umbrella_group" && item.umbrella.id === focus.umbrellaId,
  );
  const childSlugs =
    group?.type === "umbrella_group"
      ? group.organizations
          .map((organization) => organization.slug)
          .filter((slug) => visibleSlugs.has(slug))
      : [];

  if (childSlugs.length === 0) {
    return { type: "none" };
  }

  return { ...focus, childSlugs };
}
