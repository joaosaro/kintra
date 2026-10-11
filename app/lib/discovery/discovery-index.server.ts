import { scatterLocationArea } from "~/lib/organizations/location-area-shapes.server";

import { discoveryIndexFields, mapDiscoveryIndexEntry } from "./discovery-index";
import { fetchAllPages } from "./fetch-all-pages";

import type { DiscoveryIndexEntry } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Current directory version; bumped by triggers on any directory change. */
export async function getDirectoryVersion(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("directory_meta").select("version").single();

  if (error || !data) {
    throw new Error(`Unable to load directory version: ${error?.message ?? "missing row"}`);
  }

  return Number(data.version);
}

/**
 * The main map spreads entries shown by area across their neighborhood or
 * city instead of stacking them on its center. Profiles keep the center.
 */
function scatterAreaEntry(entry: DiscoveryIndexEntry): DiscoveryIndexEntry {
  const point = entry.locationArea ? scatterLocationArea(entry.slug, entry.locationArea.key) : null;

  return point ? { ...entry, location: { latitude: point[1], longitude: point[0] } } : entry;
}

export async function loadDiscoveryIndexEntries(
  supabase: SupabaseClient,
): Promise<DiscoveryIndexEntry[]> {
  try {
    const rows = await fetchAllPages<Record<string, unknown>>((from, to) =>
      supabase
        .from("public_directory_entries")
        .select(discoveryIndexFields)
        .eq("status", "approved")
        .order("name")
        .order("id")
        .range(from, to),
    );

    return rows.map(mapDiscoveryIndexEntry).map(scatterAreaEntry);
  } catch (error) {
    throw new Error(
      `Unable to load discovery index: ${error instanceof Error ? error.message : error}`,
    );
  }
}
