import type { SupabaseClient } from "@supabase/supabase-js";

export type ArchivableOrganization = { id: string; name: string; slug: string };

/** A published space or initiative a curator may disable, looked up by slug. */
export async function getArchivableOrganization(
  supabase: SupabaseClient,
  slug: string,
): Promise<ArchivableOrganization | null> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, name, slug")
    .eq("slug", slug)
    .eq("status", "approved")
    .in("entry_type", ["space", "initiative"])
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ?? null;
}

/**
 * Soft-deletes an organization: sets it to archived with the curator and reason, and frees its
 * slug (suffixed with `-archived-<id prefix>`; the original is kept in the archive log). Nothing
 * else is changed, so it can be restored by setting the status and slug back.
 */
export async function archiveOrganization(
  supabase: SupabaseClient,
  organizationId: string,
  reason: string,
) {
  const { error } = await supabase.rpc("archive_organization", {
    organization_id: organizationId,
    reason,
  });

  if (error) {
    throw error;
  }
}
