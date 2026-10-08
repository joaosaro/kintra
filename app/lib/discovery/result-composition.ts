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

  return (
    sortDelta ||
    (b.listingScore ?? 0) - (a.listingScore ?? 0) ||
    (b.connectionCount ?? 0) - (a.connectionCount ?? 0) ||
    a.name.localeCompare(b.name)
  );
}

/** People connected to a result; an umbrella group adds up its listed spaces. */
export function getResultConnectionCount(item: DiscoveryResultItem) {
  if (item.type === "umbrella_group") {
    return item.organizations.reduce(
      (total, organization) => total + (organization.connectionCount ?? 0),
      0,
    );
  }

  return item.organization.connectionCount ?? 0;
}

// Browse priority from the public view: verified owner, how to join, recent
// update, connections (capped), then profile completeness. A group ranks by its
// best member.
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
// Kintrae listings are already the website, so they rank last in the default
// (no query) listing; the penalty exceeds the highest listing score. Any search
// ranks them by relevance, but they still stay out of the top results (see
// `keepSiteListingsOutOfTop`).
const siteName = "kintrae";
const siteNamePenalty = 1000;
const siteListingProtectedSlots = 3;
const siteListingExactMatchMinLength = 3;

function getSearchRankBoost(ids: string[], searchRanks: SearchRanks | undefined) {
  if (!searchRanks) {
    return 0;
  }

  const bestRank = Math.max(0, ...ids.map((id) => searchRanks.get(id) ?? 0));

  return Math.min(maxSearchRankBoost, Math.round(bestRank * 10));
}

function getItemOrganizations(item: DiscoveryResultItem) {
  return item.type === "umbrella_group" ? item.organizations : [item.organization];
}

function isSiteListing(item: DiscoveryResultItem) {
  return getItemOrganizations(item).some((organization) =>
    [organization.name, organization.acronym].some((value) =>
      normalizedDiscoveryText(value ?? "").includes(siteName),
    ),
  );
}

function getSiteNamePenalty(item: DiscoveryResultItem) {
  return isSiteListing(item) ? siteNamePenalty : 0;
}

// A search of at least three characters that is exactly the site name, or a
// Kintrae listing's full name or acronym, may show that listing at the top.
function isExactSiteListingMatch(item: DiscoveryResultItem, normalizedQuery: string) {
  if (normalizedQuery.length < siteListingExactMatchMinLength) {
    return false;
  }

  return (
    normalizedQuery === siteName ||
    getItemOrganizations(item).some((organization) =>
      [organization.name, organization.acronym].some(
        (value) => normalizedDiscoveryText(value ?? "") === normalizedQuery,
      ),
    )
  );
}

/**
 * Moves Kintrae listings below the first three community results, keeping
 * their relative order. With fewer communities they follow the last one; an
 * exact search for them leaves them where relevance put them.
 */
function keepSiteListingsOutOfTop(results: DiscoveryResultItem[], normalizedQuery: string) {
  const ordered: DiscoveryResultItem[] = [];
  let held: DiscoveryResultItem[] = [];
  let communitiesPlaced = 0;

  for (const item of results) {
    const isSite = isSiteListing(item);

    if (
      isSite &&
      communitiesPlaced < siteListingProtectedSlots &&
      !isExactSiteListingMatch(item, normalizedQuery)
    ) {
      held.push(item);
      continue;
    }

    ordered.push(item);

    if (!isSite) {
      communitiesPlaced += 1;

      if (communitiesPlaced === siteListingProtectedSlots) {
        ordered.push(...held);
        held = [];
      }
    }
  }

  return [...ordered, ...held];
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
        connections: getResultConnectionCount(item),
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

    // The listing score caps connections, so more people still breaks ties.
    const connectionDelta = keyB.connections - keyA.connections;

    if (connectionDelta !== 0) {
      return connectionDelta;
    }

    if (a.type === "umbrella_group" && b.type === "umbrella_group") {
      return b.matchingCount - a.matchingCount || getItemName(a).localeCompare(getItemName(b));
    }

    return getItemName(a).localeCompare(getItemName(b));
  });

  return { intent, results: keepSiteListingsOutOfTop(results, normalizedQuery) };
}

export function getInitialDiscoveryFocus(results: DiscoveryResultItem[]): DiscoveryMapFocus {
  void results;

  return { type: "none" };
}
