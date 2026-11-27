import { organizationMatchesLocationFilter } from "./location-filtering";
import { classifyDiscoverySearchIntent, normalizedDiscoveryText } from "./search-intent";

import type { DiscoveryMapFocus, DiscoveryResultItem, DiscoverySearchIntent } from "./types";
import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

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

// Browse priority from the public view: verified owner, how to join, recent
// update, connections (capped), then profile completeness.
function getListingScore(item: DiscoveryResultItem) {
  return item.organization.listingScore ?? 0;
}

function getRankBucket(item: DiscoveryResultItem, intent: DiscoverySearchIntent) {
  if (intent === "local") {
    return item.rankReason === "local_match" ? 0 : 1;
  }

  // The umbrella searched for comes first, then its members.
  if (intent === "umbrella") {
    if (item.organization.isUmbrella && item.isExplicitUmbrellaMatch) {
      return 0;
    }

    return item.isExplicitUmbrellaMatch ? 1 : 2;
  }

  if (intent === "broad_family") {
    return 0;
  }

  return item.rankReason === "umbrella_match" ? 0 : 1;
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

function getSearchRankBoost(id: string, searchRanks: SearchRanks | undefined) {
  return Math.min(maxSearchRankBoost, Math.round((searchRanks?.get(id) ?? 0) * 10));
}

function isSiteListing({ organization }: DiscoveryResultItem) {
  return [organization.name, organization.acronym].some((value) =>
    normalizedDiscoveryText(value ?? "").includes(siteName),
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
    [item.organization.name, item.organization.acronym].some(
      (value) => normalizedDiscoveryText(value ?? "") === normalizedQuery,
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

  const directScore =
    getSpaceDirectScore(item.organization, normalizedQuery) +
    getSearchRankBoost(item.organization.id, searchRanks);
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

// While browsing, members of one umbrella (and its own entry) keep at least
// this many other cards between them, as long as there are others to place.
const familySpacingGap = 3;

function getFamilyId({ organization }: DiscoveryResultItem) {
  return organization.umbrella?.id ?? (organization.isUmbrella ? organization.id : null);
}

/**
 * Fills each position with the best-ranked result whose umbrella is not among
 * the previous `familySpacingGap` cards. When every remaining umbrella is, the
 * one shown longest ago goes next. Keeps one queue per umbrella, so the cost
 * grows with the number of umbrellas rather than of their members.
 */
function spaceUmbrellaFamilies(results: DiscoveryResultItem[]) {
  const queues = new Map<string | null, Array<{ item: DiscoveryResultItem; rank: number }>>();

  results.forEach((item, rank) => {
    const familyId = getFamilyId(item);
    const queue = queues.get(familyId);

    if (queue) {
      queue.push({ item, rank });
    } else {
      queues.set(familyId, [{ item, rank }]);
    }
  });

  const nextIndexes = new Map<string | null, number>();
  const lastPositions = new Map<string | null, number>();
  const spaced: DiscoveryResultItem[] = [];

  while (spaced.length < results.length) {
    const position = spaced.length;
    let best: { familyId: string | null; rank: number; shownAt: number } | null = null;

    for (const [familyId, queue] of queues) {
      const next = queue[nextIndexes.get(familyId) ?? 0];

      if (!next) {
        continue;
      }

      const lastPosition = familyId === null ? undefined : lastPositions.get(familyId);
      // -1 means free to place; otherwise where the umbrella last appeared.
      const shownAt =
        lastPosition === undefined || position - lastPosition > familySpacingGap
          ? -1
          : lastPosition;

      if (!best || shownAt < best.shownAt || (shownAt === best.shownAt && next.rank < best.rank)) {
        best = { familyId, rank: next.rank, shownAt };
      }
    }

    const { familyId } = best!;
    const index = nextIndexes.get(familyId) ?? 0;

    spaced.push(queues.get(familyId)![index]!.item);
    nextIndexes.set(familyId, index + 1);
    lastPositions.set(familyId, position);
  }

  return spaced;
}

export function composeDiscoveryResults({
  locationFilter,
  organizations,
  query,
  searchRanks,
}: {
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
  const results: DiscoveryResultItem[] = scopedOrganizations.map((organization) => ({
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
    isExplicitUmbrellaMatch: organization.isUmbrella
      ? getSpaceUmbrellaScore(organization, normalizedQuery) > 0
      : queryMatchesUmbrella(organization, normalizedQuery),
  }));

  // Scores normalize text, so compute them once per item rather than in every
  // comparison (the sort compares ~n log n pairs).
  const sortKeys = new Map(
    results.map((item) => [
      item,
      {
        bucket: getRankBucket(item, intent),
        score: getResultScore(item, normalizedQuery, searchRanks),
        listing: getListingScore(item) - (normalizedQuery ? 0 : getSiteNamePenalty(item)),
        connections: item.organization.connectionCount ?? 0,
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

    return a.organization.name.localeCompare(b.organization.name);
  });

  // Searches stay in relevance order. Site listings are left out of the spacing,
  // so they never move up to separate two members.
  const ordered = normalizedQuery
    ? results
    : [
        ...spaceUmbrellaFamilies(results.filter((item) => !isSiteListing(item))),
        ...results.filter(isSiteListing),
      ];

  return { intent, results: keepSiteListingsOutOfTop(ordered, normalizedQuery) };
}

export function getInitialDiscoveryFocus(results: DiscoveryResultItem[]): DiscoveryMapFocus {
  void results;

  return { type: "none" };
}
