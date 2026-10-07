import { discoveryIndexFields, mapDiscoveryIndexEntry } from "./discovery-index";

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

export async function loadDiscoveryIndexEntries(
  supabase: SupabaseClient,
): Promise<DiscoveryIndexEntry[]> {
  const { data, error } = await supabase
    .from("public_directory_entries")
    .select(discoveryIndexFields)
    .eq("status", "approved")
    .order("name");

  if (error) {
    throw new Error(`Unable to load discovery index: ${error.message}`);
  }

  return ((data ?? []) as Record<string, unknown>[]).map(mapDiscoveryIndexEntry);
}
