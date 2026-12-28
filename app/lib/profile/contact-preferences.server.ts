import { listRepresentedEntryIds } from "~/lib/ownership/ownership.server";

import {
  CONTACT_NOTICE_VERSION,
  getContactPreferenceChanges,
  resolveContactPreferences,
} from "./contact-preferences";

import type { ContactPreferences } from "./contact-preferences";
import type { SupabaseClient } from "@supabase/supabase-js";

/** `null` for members who represent no community, who have nothing to choose. */
export async function loadContactPreferences(
  supabase: SupabaseClient,
  userId: string,
): Promise<ContactPreferences | null> {
  const representedIds = await listRepresentedEntryIds(supabase, userId);

  if (representedIds.length === 0) {
    return null;
  }

  const { data, error } = await supabase
    .from("contact_preference_events")
    .select("kind, enabled, created_at")
    .eq("user_id", userId);

  if (error) {
    throw new Error("Unable to load contact preferences.", { cause: error });
  }

  return resolveContactPreferences(data ?? []);
}

export async function saveContactPreferences(
  supabase: SupabaseClient,
  userId: string,
  formData: FormData,
) {
  const current = await loadContactPreferences(supabase, userId);

  if (!current) {
    throw new Error("Only representatives have contact preferences.");
  }

  const rows = getContactPreferenceChanges(current, formData).map((change) => ({
    ...change,
    notice_version: CONTACT_NOTICE_VERSION,
    user_id: userId,
  }));

  if (rows.length === 0) {
    return;
  }

  const { error } = await supabase.from("contact_preference_events").insert(rows);

  if (error) {
    throw new Error("Unable to save contact preferences.", { cause: error });
  }
}
