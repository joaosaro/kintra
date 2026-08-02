import { organizationMatchesLocationFilter } from "./location-filtering";
import { classifyDiscoverySearchIntent, normalizedDiscoveryText } from "./search-intent";

import type { DiscoveryMapFocus, DiscoveryResultItem, DiscoverySearchIntent } from "./types";
import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

function getMatchedAreas(organizations: OrganizationSummary[]) {
  return [
    ...new Set(
      organizations
        .map((organization) =>
          [organization.neighborhood, organization.city].filter(Boolean).join(", "),
        )
        .filter(Boolean),
    ),
  ].slice(0, 4);
}

function queryMatchesOrganization(organization: OrganizationSummary, normalizedQuery: string) {
  if (!normalizedQuery) {
    return false;
  }

  return [organization.name, organization.acronym, organization.neighborhood, organization.city]
    .filter(Boolean)
    .some((value) => normalizedDiscoveryText(value).includes(normalizedQuery));
}

function queryMatchesUmbrella(organization: OrganizationSummary, normalizedQuery: string) {
  if (!normalizedQuery || !organization.umbrella) {
    return false;
  }

  return [
    organization.umbrella.name,
    organization.umbrella.acronym,
    ...organization.umbrella.aliases,
  ]
    .filter(Boolean)
    .some((value) => normalizedDiscoveryText(value).includes(normalizedQuery));
}

function sortSpaces(a: OrganizationSummary, b: OrganizationSummary) {
  const sortDelta = (a.umbrella?.sortOrder ?? 0) - (b.umbrella?.sortOrder ?? 0);

  return sortDelta || a.name.localeCompare(b.name);
}

function getItemName(item: DiscoveryResultItem) {
  return item.type === "umbrella_group" ? item.umbrella.name : item.organization.name;
}

function getRankBucket(item: DiscoveryResultItem, intent: DiscoverySearchIntent) {
  if (intent === "local") {
    return item.type === "space" && item.rankReason === "local_match" ? 0 : 1;
  }

  if (intent === "umbrella") {
    return item.type === "umbrella_group" && item.isExplicitUmbrellaMatch ? 0 : 1;
  }

  if (intent === "broad_family") {
    return item.type === "umbrella_group" ? 0 : 1;
  }

  return 1;
}

export function composeDiscoveryResults({
  locationFilter,
  organizations,
  query,
}: {
  locationFilter?: LocationFilter;
  organizations: OrganizationSummary[];
  query: string;
}) {
  const normalizedQuery = normalizedDiscoveryText(query);
  const scopedOrganizations = locationFilter
    ? organizations.filter((organization) =>
        organizationMatchesLocationFilter(organization, locationFilter),
      )
    : organizations;
  const intent = classifyDiscoverySearchIntent(query, scopedOrganizations);
  const grouped = new Map<string, OrganizationSummary[]>();
  const groupedSlugs = new Set<string>();
  const groupedUmbrellaIds = new Set<string>();
  const results: DiscoveryResultItem[] = [];

  for (const organization of scopedOrganizations) {
    if (!organization.umbrella) {
      continue;
    }

    const siblings = grouped.get(organization.umbrella.id) ?? [];
    siblings.push(organization);
    grouped.set(organization.umbrella.id, siblings);
  }

  for (const siblings of grouped.values()) {
    const [first] = siblings;

    if (!first?.umbrella) {
      continue;
    }

    const sortedSiblings = [...siblings].sort(sortSpaces);
    const isExplicitUmbrellaMatch = sortedSiblings.some((organization) =>
      queryMatchesUmbrella(organization, normalizedQuery),
    );
    const shouldGroup =
      intent !== "local" &&
      (sortedSiblings.length >= 3 ||
        intent === "broad_family" ||
        (intent === "umbrella" && isExplicitUmbrellaMatch));

    if (!shouldGroup) {
      continue;
    }

    for (const organization of sortedSiblings) {
      groupedSlugs.add(organization.slug);
    }

    groupedUmbrellaIds.add(first.umbrella.id);
    results.push({
      type: "umbrella_group",
      umbrella: first.umbrella,
      organizations: sortedSiblings,
      matchingCount: sortedSiblings.length,
      matchedAreas: getMatchedAreas(sortedSiblings),
      isExplicitUmbrellaMatch,
    });
  }

  for (const organization of scopedOrganizations) {
    if (groupedSlugs.has(organization.slug)) {
      continue;
    }

    if (organization.isUmbrella && groupedUmbrellaIds.has(organization.id)) {
      continue;
    }

    results.push({
      type: "space",
      organization,
      umbrellaContext: organization.umbrella,
      rankReason: queryMatchesOrganization(organization, normalizedQuery)
        ? "local_match"
        : normalizedQuery
          ? "text_match"
          : "filter_match",
    });
  }

  results.sort((a, b) => {
    const rankDelta = getRankBucket(a, intent) - getRankBucket(b, intent);

    if (rankDelta !== 0) {
      return rankDelta;
    }

    if (a.type === "umbrella_group" && b.type === "umbrella_group") {
      return b.matchingCount - a.matchingCount || getItemName(a).localeCompare(getItemName(b));
    }

    return getItemName(a).localeCompare(getItemName(b));
  });

  return { intent, results };
}

export function getInitialDiscoveryFocus(results: DiscoveryResultItem[]): DiscoveryMapFocus {
  void results;

  return { type: "none" };
}
