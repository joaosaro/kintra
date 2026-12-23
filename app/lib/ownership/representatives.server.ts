import { loadAccountContact } from "~/lib/auth/account-contact.server";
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
 * Current representatives of each entry. Callers must first check that the viewer
 * is a curator, or represents the entry: names come from a service-role read.
 * Account emails are for curators only, so representatives pass includeEmails
 * false.
 */
export async function listRepresentativesByEntry(
  supabase: SupabaseClient,
  entryIds: string[],
  { includeEmails }: { includeEmails: boolean },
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

  const userIds = [...new Set(rows.map((row) => row.user_id))];
  const [profiles, contacts] = await Promise.all([
    createSupabaseAdminClient().from("profiles").select("id, display_name").in("id", userIds),
    Promise.all(
      (includeEmails ? userIds : []).map(async (id) => [id, await loadAccountContact(id)] as const),
    ),
  ]);
  const emailsById = new Map(contacts.map(([id, contact]) => [id, contact?.email ?? null]));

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
      email: emailsById.get(row.user_id) ?? null,
      source: row.source,
      userId: row.user_id,
    });
  }

  return byEntry;
}
