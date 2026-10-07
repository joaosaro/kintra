import { fetchAllPages } from "./fetch-all-pages";
import { buildDirectoryTsQuery, isServerSearchable } from "./search-query";

import type { DiscoverySearchHit } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const maxSearchResults = 2000;

/**
 * Ranked ids of approved entries matching `query`. `search_directory` is only
 * executable by the service role, so `admin` must be the service-role client.
 */
export async function searchDirectory(
  admin: SupabaseClient,
  query: string,
): Promise<DiscoverySearchHit[]> {
  const raw = query.trim();
  const tsq = buildDirectoryTsQuery(raw);

  if (!isServerSearchable(raw)) {
    return [];
  }

  let rows: { id: string; rank: number; via_umbrella: boolean }[];

  try {
    // The RPC already orders by rank and id, so ranges are stable.
    rows = await fetchAllPages(
      (from, to) =>
        admin.rpc("search_directory", { tsq, raw, max_results: maxSearchResults }).range(from, to),
      { limit: maxSearchResults },
    );
  } catch (error) {
    throw new Error(
      `Unable to search directory: ${error instanceof Error ? error.message : error}`,
    );
  }

  return rows.map((row) => ({
    id: String(row.id),
    rank: Number(row.rank),
    viaUmbrella: row.via_umbrella === true,
  }));
}
