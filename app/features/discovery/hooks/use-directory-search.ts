import { useEffect, useState } from "react";

import { toSearchMatches } from "~/lib/discovery/discovery-view";
import { isServerSearchable, normalizeSearchRequestQuery } from "~/lib/discovery/search-query";

import type { DiscoverySearchMatches } from "~/lib/discovery/discovery-view";
import type { DiscoverySearchHit } from "~/lib/discovery/types";

const searchDebounceMs = 250;

// Responses for this page view, by version and normalized query.
const searchCache = new Map<string, DiscoverySearchMatches>();

function getCacheKey(version: number, query: string) {
  return `${version}:${query}`;
}

/**
 * Server search for the current query, debounced. Returns null matches while
 * a new query is pending (the caller falls back to instant name matching), or
 * when the query is too short to search on the server.
 */
export function useDirectorySearch(query: string, version: number, enabled: boolean) {
  const normalizedQuery = normalizeSearchRequestQuery(query);
  const searchable = enabled && isServerSearchable(normalizedQuery);
  const cacheKey = getCacheKey(version, normalizedQuery);
  const [loaded, setLoaded] = useState<{ key: string; matches: DiscoverySearchMatches } | null>(
    null,
  );

  useEffect(() => {
    if (!searchable || searchCache.has(cacheKey)) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ v: String(version), q: normalizedQuery });

      fetch(`/api/discovery/search?${params}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Discovery search failed: ${response.status}`);
          }

          return response.json() as Promise<{ hits: DiscoverySearchHit[] }>;
        })
        .then(({ hits }) => {
          const matches = toSearchMatches(hits);

          searchCache.set(cacheKey, matches);
          setLoaded({ key: cacheKey, matches });
        })
        .catch(() => {
          // Aborted or failed: keep instant client-side matching for this query.
        });
    }, searchDebounceMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [cacheKey, normalizedQuery, searchable, version]);

  if (!searchable) {
    return { isSearching: false, matches: null };
  }

  const matches = searchCache.get(cacheKey) ?? (loaded?.key === cacheKey ? loaded.matches : null);

  return { isSearching: matches === null, matches };
}
