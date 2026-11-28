import { listMemberAffiliations } from "~/lib/member-affiliations/member-affiliations.server";
import { mergeMemberConnections } from "~/lib/members/member-connections";
import { listRepresentedEntryIds } from "~/lib/ownership/ownership.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { MemberConnection } from "~/lib/members/member-connections";

export type MemberProfile = {
  avatarUrl: string | null;
  connections: MemberConnection[];
  displayName: string;
  id: string;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Loads the profile of a member that signed-in visitors can already see on
 * organization pages. Returns null unless the member is connected to at least
 * one approved organization, so this never exposes accounts beyond that
 * audience. Callers must authenticate the viewer before calling it.
 */
export async function getMemberProfile(
  supabase: SupabaseClient,
  memberId: string,
): Promise<MemberProfile | null> {
  if (!uuidPattern.test(memberId)) {
    return null;
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // Organization pages show every affiliation to signed-in visitors, so the
  // profile mirrors that audience rule through the request client's RLS.
  const affiliations = await listMemberAffiliations(supabase, memberId);

  // Representatives without an affiliation are outside the profiles RLS policy. These
  // narrow server-only reads follow the viewer check above.
  const admin = createSupabaseAdminClient();
  const representedIds = await listRepresentedEntryIds(admin, memberId);
  const [ownedResult, profileResult] = await Promise.all([
    admin
      .from("directory_entries")
      .select("id, name, slug")
      .in("id", representedIds)
      .eq("status", "approved"),
    admin.from("profiles").select("avatar_url, display_name").eq("id", memberId).maybeSingle(),
  ]);

  if (ownedResult.error) {
    throw new Error("Unable to load member organizations.", { cause: ownedResult.error });
  }

  if (profileResult.error) {
    throw new Error("Unable to load member profile.", { cause: profileResult.error });
  }

  const ownedOrganizations = (ownedResult.data ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
  }));
  const connections = mergeMemberConnections(affiliations, ownedOrganizations);

  if (!profileResult.data || connections.length === 0) {
    return null;
  }

  return {
    avatarUrl: String(profileResult.data.avatar_url ?? "").trim() || null,
    connections,
    displayName: String(profileResult.data.display_name ?? "").trim(),
    id: memberId,
  };
}
