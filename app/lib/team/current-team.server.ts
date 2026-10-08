import { listMemberAffiliations } from "~/lib/member-affiliations/member-affiliations.server";
import { listManagedOrganizations } from "~/lib/ownership/ownership.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { MemberAffiliationRelationship } from "~/lib/member-affiliations/member-affiliations.server";

export type TeamConnectionRelationship = MemberAffiliationRelationship | "owner";

export type TeamConnection = {
  id: string;
  name: string;
  relationships: TeamConnectionRelationship[];
  slug: string;
};

const relationshipOrder: TeamConnectionRelationship[] = [
  "owner",
  "member",
  "supporter",
  "interested",
];

function addConnectionRelationship(
  connections: Map<string, TeamConnection>,
  connection: Omit<TeamConnection, "relationships"> & {
    relationship: TeamConnectionRelationship;
  },
) {
  const existing = connections.get(connection.id);

  if (!existing) {
    connections.set(connection.id, {
      id: connection.id,
      name: connection.name,
      relationships: [connection.relationship],
      slug: connection.slug,
    });

    return;
  }

  if (!existing.relationships.includes(connection.relationship)) {
    existing.relationships.push(connection.relationship);
    existing.relationships.sort(
      (first, second) => relationshipOrder.indexOf(first) - relationshipOrder.indexOf(second),
    );
  }
}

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

  const connectionsById = new Map<string, TeamConnection>();

  for (const affiliation of affiliations) {
    addConnectionRelationship(connectionsById, {
      id: affiliation.id,
      name: affiliation.name,
      relationship: affiliation.relationship,
      slug: affiliation.slug,
    });
  }

  for (const organization of managedOrganizations) {
    addConnectionRelationship(connectionsById, {
      id: organization.id,
      name: organization.name,
      relationship: "owner",
      slug: organization.slug,
    });
  }

  return [...connectionsById.values()].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}
