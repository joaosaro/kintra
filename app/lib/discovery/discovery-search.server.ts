import { buildDirectoryTsQuery } from "./search-query";

import type { DiscoverySearchHit } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const maxSearchResults = 2000;
const minTypoQueryLength = 3;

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

  if (!tsq && raw.length < minTypoQueryLength) {
    return [];
  }

  const { data, error } = await admin.rpc("search_directory", {
    tsq,
    raw,
    max_results: maxSearchResults,
  });

  if (error) {
    throw new Error(`Unable to search directory: ${error.message}`);
  }

  return ((data ?? []) as { id: string; rank: number; via_umbrella: boolean }[]).map((row) => ({
    id: String(row.id),
    rank: Number(row.rank),
    viaUmbrella: row.via_umbrella === true,
  }));
}
