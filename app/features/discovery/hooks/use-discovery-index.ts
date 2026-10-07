import { useEffect, useState } from "react";

import type { DiscoveryIndex, DiscoveryIndexEntry } from "~/lib/discovery/types";

// Shared across mounts so client navigations between discovery routes reuse it.
const loadedIndexes = new Map<number, DiscoveryIndexEntry[]>();
const pendingIndexes = new Map<number, Promise<DiscoveryIndexEntry[]>>();

function loadIndex(version: number) {
  const pending =
    pendingIndexes.get(version) ??
    fetch(`/api/discovery/index?v=${version}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Discovery index request failed: ${response.status}`);
        }

        return response.json() as Promise<DiscoveryIndex>;
      })
      .then((index) => {
        loadedIndexes.set(version, index.entries);

        return index.entries;
      })
      .finally(() => pendingIndexes.delete(version));

  pendingIndexes.set(version, pending);

  return pending;
}

/**
 * Loads the compact directory index for `version` after hydration. The URL is
 * versioned and immutable, so repeat visits come from the browser cache.
 * Returns null until loaded (or when disabled), and keeps null on failure so
 * the server-rendered page stays usable.
 */
export function useDiscoveryIndex(version: number, enabled: boolean) {
  const [entries, setEntries] = useState<DiscoveryIndexEntry[] | null>(
    () => loadedIndexes.get(version) ?? null,
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let cancelled = false;

    loadIndex(version)
      .then((loaded) => {
        if (!cancelled) {
          setEntries(loaded);
        }
      })
      .catch(() => {
        // Filters keep working on the server-rendered results; a reload retries.
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, version]);

  return enabled ? entries : null;
}
