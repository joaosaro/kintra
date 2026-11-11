import { listMemberAffiliations } from "~/lib/member-affiliations/member-affiliations.server";
import { mergeMemberConnections } from "~/lib/members/member-connections";
import { listManagedOrganizations } from "~/lib/ownership/ownership.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type {
  MemberConnection,
  MemberConnectionRelationship,
} from "~/lib/members/member-connections";

export type TeamConnectionRelationship = MemberConnectionRelationship;

export type TeamConnection = MemberConnection;

export async function listPublicTeamMemberConnections(userId: string): Promise<TeamConnection[]> {
  let supabase;

  try {
    supabase = createSupabaseAdminClient();
  } catch (error) {
    console.warn("Team connections are unavailable without a Supabase admin client.", error);

    return [];
  }

  let managedOrganizations;
  let affiliations;

  try {
    [managedOrganizations, affiliations] = await Promise.all([
      listManagedOrganizations(supabase, userId),
      listMemberAffiliations(supabase, userId, { includePrivate: false }),
    ]);
  } catch (error) {
    console.warn("Team connections could not be loaded.", error);

    return [];
  }

  return mergeMemberConnections(affiliations, managedOrganizations);
}
