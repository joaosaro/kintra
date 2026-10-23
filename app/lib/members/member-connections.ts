import type { MemberAffiliationRelationship } from "~/lib/member-affiliations/member-affiliations.server";

export type MemberConnectionRelationship = MemberAffiliationRelationship | "owner";

export type MemberConnection = {
  id: string;
  name: string;
  relationships: MemberConnectionRelationship[];
  slug: string;
};

type ConnectedOrganization = { id: string; name: string; slug: string };

export const memberConnectionRelationshipOrder: MemberConnectionRelationship[] = [
  "owner",
  "member",
  "supporter",
  "interested",
];

function addConnectionRelationship(
  connections: Map<string, MemberConnection>,
  organization: ConnectedOrganization,
  relationship: MemberConnectionRelationship,
) {
  const existing = connections.get(organization.id);

  if (!existing) {
    connections.set(organization.id, {
      id: organization.id,
      name: organization.name,
      relationships: [relationship],
      slug: organization.slug,
    });

    return;
  }

  if (!existing.relationships.includes(relationship)) {
    existing.relationships.push(relationship);
    existing.relationships.sort(
      (first, second) =>
        memberConnectionRelationshipOrder.indexOf(first) -
        memberConnectionRelationshipOrder.indexOf(second),
    );
  }
}

// Merges self-declared affiliations and approved ownership into one entry per
// organization, so a representative who is also a member appears once.
export function mergeMemberConnections(
  affiliations: Array<ConnectedOrganization & { relationship: MemberAffiliationRelationship }>,
  ownedOrganizations: ConnectedOrganization[],
): MemberConnection[] {
  const connectionsById = new Map<string, MemberConnection>();

  for (const affiliation of affiliations) {
    addConnectionRelationship(connectionsById, affiliation, affiliation.relationship);
  }

  for (const organization of ownedOrganizations) {
    addConnectionRelationship(connectionsById, organization, "owner");
  }

  return [...connectionsById.values()].sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}
