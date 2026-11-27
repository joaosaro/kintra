import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { ClaimRepresentative, RepresentativeSource } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type RepresentativeRow = {
  created_at: string;
  entry_id: string;
  source: RepresentativeSource;
  user_id: string;
};

/**
 * Current representatives of each entry, for curator claim review. Callers must
 * require a curator first: names come from a service-role profile read.
 */
export async function listRepresentativesByEntry(
  supabase: SupabaseClient,
  entryIds: string[],
): Promise<Record<string, ClaimRepresentative[]>> {
  if (entryIds.length === 0) {
    return {};
  }

  const [spaces, initiatives] = await Promise.all([
    supabase
      .from("spaces_representatives")
      .select("entry_id:space_id, user_id, source, created_at")
      .in("space_id", entryIds),
    supabase
      .from("initiatives_representatives")
      .select("entry_id:initiative_id, user_id, source, created_at")
      .in("initiative_id", entryIds),
  ]);
  const error = spaces.error ?? initiatives.error;

  if (error) {
    throw new Error("Unable to load organization representatives.", { cause: error });
  }

  const rows = [...(spaces.data ?? []), ...(initiatives.data ?? [])] as RepresentativeRow[];

  if (rows.length === 0) {
    return {};
  }

  const profiles = await createSupabaseAdminClient()
    .from("profiles")
    .select("id, display_name")
    .in("id", [...new Set(rows.map((row) => row.user_id))]);

  if (profiles.error) {
    throw new Error("Unable to load representative names.", { cause: profiles.error });
  }

  const namesById = new Map(
    (profiles.data ?? []).map((row) => [String(row.id), String(row.display_name ?? "").trim()]),
  );
  const byEntry: Record<string, ClaimRepresentative[]> = {};

  for (const row of rows.sort((first, second) =>
    first.created_at.localeCompare(second.created_at),
  )) {
    (byEntry[row.entry_id] ??= []).push({
      displayName: namesById.get(row.user_id) ?? "",
      source: row.source,
      userId: row.user_id,
    });
  }

  return byEntry;
}
