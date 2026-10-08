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

function getBestTermScore(terms: Array<string | null | undefined>, normalizedQuery: string) {
  if (!normalizedQuery) {
    return 0;
  }

  let bestScore = 0;

  for (const term of terms) {
    if (!term) {
      continue;
    }

    const normalizedTerm = normalizedDiscoveryText(term);

    if (!normalizedTerm) {
      continue;
    }

    if (normalizedTerm === normalizedQuery) {
      bestScore = Math.max(bestScore, 160);
      continue;
    }

    if (normalizedTerm.startsWith(normalizedQuery)) {
      bestScore = Math.max(bestScore, 120);
      continue;
    }

    if (normalizedTerm.includes(normalizedQuery)) {
      bestScore = Math.max(bestScore, 90);
      continue;
    }

    const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

    if (queryTokens.length > 0 && queryTokens.every((token) => normalizedTerm.includes(token))) {
      bestScore = Math.max(bestScore, 70);
    }
  }

  return bestScore;
}

function getSpaceDirectScore(organization: OrganizationSummary, normalizedQuery: string) {
  return getBestTermScore(
    [
      organization.name,
      organization.acronym,
      organization.neighborhood,
      organization.city,
      organization.description,
      ...organization.categories,
    ],
    normalizedQuery,
  );
}

function getSpaceUmbrellaScore(organization: OrganizationSummary, normalizedQuery: string) {
  if (organization.isUmbrella) {
    return getBestTermScore(
      [organization.name, organization.acronym, organization.description],
      normalizedQuery,
    );
  }

  if (!organization.umbrella) {
    return 0;
  }

  return getBestTermScore(
    [
      organization.umbrella.name,
      organization.umbrella.acronym,
      organization.umbrella.description,
      ...organization.umbrella.aliases,
    ],
    normalizedQuery,
  );
}

function sortSpaces(a: OrganizationSummary, b: OrganizationSummary) {
  const sortDelta = (a.umbrella?.sortOrder ?? 0) - (b.umbrella?.sortOrder ?? 0);

  return sortDelta || (b.listingScore ?? 0) - (a.listingScore ?? 0) || a.name.localeCompare(b.name);
}

// Browse priority from the public view: verified owner, how to join, recent
// update, then profile completeness. A group ranks by its best member.
function getListingScore(item: DiscoveryResultItem) {
  if (item.type === "umbrella_group") {
    return Math.max(0, ...item.organizations.map((organization) => organization.listingScore ?? 0));
  }

  return item.organization.listingScore ?? 0;
}

function getItemName(item: DiscoveryResultItem) {
  return item.type === "umbrella_group" ? item.umbrella.name : item.organization.name;
}

function getRankBucket(item: DiscoveryResultItem, intent: DiscoverySearchIntent) {
  if (intent === "local") {
    return item.type === "space" && item.rankReason === "local_match" ? 0 : 1;
  }

  if (intent === "umbrella") {
    if (item.type === "umbrella_group" && item.isExplicitUmbrellaMatch) {
      return 0;
    }

    return item.type === "space" && item.rankReason === "umbrella_match" ? 1 : 2;
  }

  if (intent === "broad_family") {
    return item.type === "umbrella_group" ? 0 : 1;
  }

  if (item.type === "space" && item.rankReason === "umbrella_match") {
    return 0;
  }

  return 1;
}

type SearchRanks = ReadonlyMap<string, number>;

// Server search ranks (ts_rank_cd + trigram similarity, roughly 0–10) add a
// boost that stays below a name match (70+), so matches found only in a
// description rank after name, acronym, and place matches.
const maxSearchRankBoost = 60;
// Kintrae listings are already the website, so they rank lower in the default
// (no query) listing. Any search ranks them by relevance as usual.
const siteName = "kintrae";
const siteNamePenalty = 100;

function getSearchRankBoost(ids: string[], searchRanks: SearchRanks | undefined) {
  if (!searchRanks) {
    return 0;
  }

  const bestRank = Math.max(0, ...ids.map((id) => searchRanks.get(id) ?? 0));

  return Math.min(maxSearchRankBoost, Math.round(bestRank * 10));
}

function getSiteNamePenalty(item: DiscoveryResultItem) {
  const organizations = item.type === "umbrella_group" ? item.organizations : [item.organization];
  const matchesSiteName = organizations.some((organization) =>
    [organization.name, organization.acronym].some((value) =>
      normalizedDiscoveryText(value ?? "").includes(siteName),
    ),
  );

  return matchesSiteName ? siteNamePenalty : 0;
}

function getResultScore(
  item: DiscoveryResultItem,
  normalizedQuery: string,
  searchRanks: SearchRanks | undefined,
) {
  // Without a query, the listing score decides the order (see the sort below).
  if (!normalizedQuery) {
    return 0;
  }

  if (item.type === "umbrella_group") {
    const rankBoost = getSearchRankBoost(
      [item.umbrella.id, ...item.organizations.map((organization) => organization.id)],
      searchRanks,
    );

    return (
      rankBoost +
      getBestTermScore(
        [
          item.umbrella.name,
          item.umbrella.acronym,
          item.umbrella.description,
          ...item.umbrella.aliases,
        ],
        normalizedQuery,
      ) +
      item.matchingCount * 5
    );
  }

  const directScore =
    getSpaceDirectScore(item.organization, normalizedQuery) +
    getSearchRankBoost([item.organization.id], searchRanks);
  const umbrellaScore = getSpaceUmbrellaScore(item.organization, normalizedQuery);
  const umbrellaBoost = item.organization.isUmbrella ? 25 : 0;

  if (item.rankReason === "local_match") {
    return directScore + umbrellaScore;
  }

  if (item.rankReason === "umbrella_match") {
    return umbrellaScore + directScore + umbrellaBoost;
  }

  return directScore + Math.floor(umbrellaScore / 2) + umbrellaBoost;
}

export function composeDiscoveryResults({
  groupAllUmbrellas = false,
  locationFilter,
  organizations,
  query,
  searchRanks,
}: {
  /** Always collapse members under their umbrella (e.g. the "Multi-space" filter). */
  groupAllUmbrellas?: boolean;
  locationFilter?: LocationFilter;
  organizations: OrganizationSummary[];
  query: string;
  /** Ranks from the `search_directory` RPC, by entry id. */
  searchRanks?: SearchRanks;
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
      groupAllUmbrellas ||
      (intent !== "local" &&
        (sortedSiblings.length >= 3 ||
          intent === "broad_family" ||
          (intent === "umbrella" && isExplicitUmbrellaMatch)));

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

    const directUmbrellaMatch =
      organization.isUmbrella && getSpaceUmbrellaScore(organization, normalizedQuery) > 0;

    if (
      organization.isUmbrella &&
      groupedUmbrellaIds.has(organization.id) &&
      (intent === "broad_family" || !directUmbrellaMatch)
    ) {
      continue;
    }

    results.push({
      type: "space",
      organization,
      umbrellaContext: organization.umbrella,
      rankReason: queryMatchesOrganization(organization, normalizedQuery)
        ? "local_match"
        : getSpaceUmbrellaScore(organization, normalizedQuery) > 0
          ? "umbrella_match"
          : normalizedQuery
            ? "text_match"
            : "filter_match",
    });
  }

  // Scores normalize text, so compute them once per item rather than in every
  // comparison (the sort compares ~n log n pairs).
  const sortKeys = new Map(
    results.map((item) => [
      item,
      {
        bucket: getRankBucket(item, intent),
        score: getResultScore(item, normalizedQuery, searchRanks),
        listing: getListingScore(item) - (normalizedQuery ? 0 : getSiteNamePenalty(item)),
      },
    ]),
  );

  results.sort((a, b) => {
    const keyA = sortKeys.get(a)!;
    const keyB = sortKeys.get(b)!;
    const rankDelta = keyA.bucket - keyB.bucket;

    if (rankDelta !== 0) {
      return rankDelta;
    }

    const scoreDelta = keyB.score - keyA.score;

    if (scoreDelta !== 0) {
      return scoreDelta;
    }

    // Relevance first; the listing score only orders equally relevant results.
    const listingDelta = keyB.listing - keyA.listing;

    if (listingDelta !== 0) {
      return listingDelta;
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
