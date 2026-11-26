import { listOrganizationSummariesByIds } from "~/lib/organizations/organizations";
import { createSupabaseAdminClient, createSupabasePublicClient } from "~/lib/supabase.server";

import { getDirectoryVersion, loadDiscoveryIndexEntries } from "./discovery-index.server";
import { searchDirectory } from "./discovery-search.server";
import { composeDiscoveryView, toSearchMatches } from "./discovery-view";
import { indexEntriesToSummaries } from "./index-summaries";
import { getLinkedUmbrellaFocus } from "./map-focus";
import { paginateResults } from "./pagination";
import { isServerSearchable } from "./search-query";

import type {
  DiscoveryFilters,
  DiscoveryIndex,
  DiscoveryIndexEntry,
  DiscoveryPayload,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const indexFetchTimeoutMs = 3000;

// Warm function instances reuse the last index until the directory changes.
let memoizedIndex: { version: number; entries: DiscoveryIndexEntry[] } | null = null;

async function fetchIndexThroughCdn(request: Request, version: number) {
  try {
    const response = await fetch(new URL(`/api/discovery/index?v=${version}`, request.url), {
      signal: AbortSignal.timeout(indexFetchTimeoutMs),
    });

    if (!response.ok) {
      return null;
    }

    const index = (await response.json()) as DiscoveryIndex;

    return index.version === version ? index.entries : null;
  } catch {
    return null;
  }
}

/**
 * The index comes from the CDN-cached index route, so a cache hit costs no
 * database egress. Protected previews (Vercel Authentication) or a timeout
 * fall back to reading the database directly.
 */
async function loadIndexEntries(request: Request, supabase: SupabaseClient, version: number) {
  if (memoizedIndex?.version === version) {
    return memoizedIndex.entries;
  }

  const entries =
    (await fetchIndexThroughCdn(request, version)) ?? (await loadDiscoveryIndexEntries(supabase));
  memoizedIndex = { version, entries };

  return entries;
}

/** Server-renders the requested discovery page from the index plus its cards. */
export async function loadDiscovery(
  request: Request,
  filters: DiscoveryFilters,
  page: number,
  { mapUmbrellaSlug = null }: { mapUmbrellaSlug?: string | null } = {},
): Promise<DiscoveryPayload> {
  const supabase = createSupabasePublicClient();
  const admin = createSupabaseAdminClient();
  const version = await getDirectoryVersion(supabase);
  const [entries, hits] = await Promise.all([
    loadIndexEntries(request, supabase, version),
    isServerSearchable(filters.query) ? searchDirectory(admin, filters.query) : null,
  ]);
  const organizations = indexEntriesToSummaries(entries);
  const view = composeDiscoveryView({
    filters,
    organizations,
    search: hits ? toSearchMatches(hits) : null,
  });
  const { cardIds, hasMore, items } = paginateResults(view.results, page);
  const cards = await listOrganizationSummariesByIds(supabase, cardIds, admin);

  return {
    version,
    filters,
    page,
    focus: getLinkedUmbrellaFocus(mapUmbrellaSlug, organizations),
    initialView: {
      results: items,
      cards,
      hasMore,
      organizationsCount: view.organizations.length,
      directorySize: organizations.length,
    },
  };
}
