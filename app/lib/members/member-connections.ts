import type {
  MemberAffiliationRelationship,
  PublicMemberAffiliationStats,
} from "~/lib/member-affiliations/member-affiliations.server";

export type MemberConnectionRelationship = MemberAffiliationRelationship | "owner";

export type ConnectedPerson = PublicMemberAffiliationStats["members"][number];

export type ConnectedPeopleGroup = {
  people: ConnectedPerson[];
  relationship: MemberConnectionRelationship;
};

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

// Groups the people connected to an organization in member-profile order. A
// representative appears once, under Representative, whatever they declared.
export function groupConnectedPeople(people: ConnectedPerson[]): ConnectedPeopleGroup[] {
  return memberConnectionRelationshipOrder
    .map((relationship) => ({
      people: people.filter((person) =>
        person.connectionRole === "owner"
          ? relationship === "owner"
          : person.relationship === relationship,
      ),
      relationship,
    }))
    .filter((group) => group.people.length > 0);
}

const publicConnectionPreviewAvatars = 4;

export type PublicConnectionPreview = { avatarCount: number; total: number };

/**
 * What a signed-out visitor may see about connections: the public total and
 * how many placeholder shapes stand in for people. Null when there is nobody
 * to show, so a missing or odd count never renders "0 people".
 */
export function getPublicConnectionPreview(
  count: number | null | undefined,
): PublicConnectionPreview | null {
  if (typeof count !== "number" || !Number.isInteger(count) || count <= 0) {
    return null;
  }

  return { avatarCount: Math.min(count, publicConnectionPreviewAvatars), total: count };
}
