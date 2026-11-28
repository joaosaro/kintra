import { projectPublicLocation } from "~/lib/organizations/location-privacy";
import { getRepresentativeUserIds } from "~/lib/ownership/ownership.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { CategoryKey, OrganizationSummary } from "~/lib/organizations/types";

export const memberAffiliationRelationships = ["member", "supporter", "interested"] as const;

export type MemberAffiliationRelationship = (typeof memberAffiliationRelationships)[number];

export type MemberAffiliationVisibility = "private" | "organization_page";

export type MemberAffiliation = {
  relationship: MemberAffiliationRelationship;
  visibility: MemberAffiliationVisibility;
};

export type MemberAffiliatedOrganization = OrganizationSummary &
  MemberAffiliation & {
    affiliatedAt: string;
    updatedAt: string;
  };

export type PublicMemberAffiliationStats = {
  total: number;
  members: Array<{
    avatarUrl: string | null;
    connectionRole?: "owner";
    displayName: string;
    relationship: MemberAffiliationRelationship;
    userId: string;
    visibility: MemberAffiliationVisibility;
  }>;
};

type EntryType = "space" | "initiative";

type AffiliationRow = {
  entry_id: string;
  entry_type: EntryType;
  relationship: MemberAffiliationRelationship;
  visibility: MemberAffiliationVisibility;
  created_at: string;
  updated_at: string;
};

type AffiliatedOrganizationRow = {
  id: string;
  slug: string;
  name: string;
  acronym: string | null;
  organization_legal_form: string | null;
  entry_type: string;
  primary_category: string;
  categories: string[];
  neighborhood: string;
  city: string;
  description: string;
  location_visibility: string | null;
  location_area: string | null;
  latitude: number | null;
  longitude: number | null;
  public_position_status: OrganizationSummary["publicPositionStatus"];
  religious_affiliation_status: OrganizationSummary["religiousAffiliationStatus"];
};

type SupabaseQueryError = {
  code?: string;
  message?: string;
};

export function summarizeAffiliationConnections(
  rows: Array<{ relationship: MemberAffiliationRelationship; userId: string }>,
  representativeUserIds: string[],
) {
  const counts = new Map<MemberAffiliationRelationship, number>();

  for (const row of rows) {
    counts.set(row.relationship, (counts.get(row.relationship) ?? 0) + 1);
  }

  // A representative who also declared a connection is already counted.
  const affiliatedUserIds = new Set(rows.map((row) => row.userId));
  const additionalRepresentatives = representativeUserIds.filter(
    (userId) => !affiliatedUserIds.has(userId),
  ).length;

  if (additionalRepresentatives > 0) {
    counts.set("member", (counts.get("member") ?? 0) + additionalRepresentatives);
  }

  return {
    total: rows.length + additionalRepresentatives,
    relationships: counts,
  };
}

function isAffiliationRelationship(value: string): value is MemberAffiliationRelationship {
  return memberAffiliationRelationships.includes(value as MemberAffiliationRelationship);
}

function isUnavailableAffiliationsTableError(error: SupabaseQueryError | null) {
  return error?.code === "PGRST205" && /member_affiliations/.test(error.message ?? "");
}

function affiliationVisibilityFromValue(
  value: unknown,
  fallback: MemberAffiliationVisibility = "private",
): MemberAffiliationVisibility {
  if (value === "organization_page" || value === "private") {
    return value;
  }

  return fallback;
}

async function getEntryType(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<EntryType | null> {
  const { data, error } = await supabase
    .from("public_directory_entries")
    .select("id, entry_type")
    .eq("id", organizationId)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data.entry_type === "space" || data.entry_type === "initiative" ? data.entry_type : null;
}

function tableForEntryType(type: EntryType) {
  return type === "space" ? "spaces_member_affiliations" : "initiatives_member_affiliations";
}

function idColumnForEntryType(type: EntryType) {
  return type === "space" ? "space_id" : "initiative_id";
}

function mapAffiliatedOrganizationRow(
  row: AffiliatedOrganizationRow,
  affiliation: AffiliationRow,
): MemberAffiliatedOrganization {
  const projection = projectPublicLocation({
    area: row.location_area,
    city: row.city,
    latitude: row.latitude,
    longitude: row.longitude,
    neighborhood: row.neighborhood,
    visibility: row.location_visibility,
  });

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    acronym: row.acronym ?? "",
    logoUrl: null,
    organizationLegalForm:
      row.organization_legal_form as OrganizationSummary["organizationLegalForm"],
    organizationType:
      row.entry_type === "space" || row.entry_type === "initiative" ? row.entry_type : "initiative",
    primaryCategory: row.primary_category as CategoryKey,
    categories: row.categories ?? [],
    neighborhood: row.neighborhood ?? "",
    city: row.city ?? "",
    description: row.description,
    location: projection.location,
    locationArea: projection.locationArea,
    isUmbrella: false,
    umbrella: null,
    publicPositionStatus: row.public_position_status ?? null,
    religiousAffiliationStatus: row.religious_affiliation_status ?? null,
    relationship: affiliation.relationship,
    visibility: affiliation.visibility,
    affiliatedAt: affiliation.created_at,
    updatedAt: affiliation.updated_at,
  };
}

export async function getMemberAffiliation(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<MemberAffiliation | null> {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    return null;
  }

  const { data, error } = await supabase
    .from(tableForEntryType(entryType))
    .select("relationship, visibility")
    .eq("user_id", userId)
    .eq(idColumnForEntryType(entryType), organizationId)
    .maybeSingle();

  if (error || !data || !isAffiliationRelationship(String(data.relationship))) {
    return null;
  }

  return {
    relationship: data.relationship as MemberAffiliationRelationship,
    visibility: affiliationVisibilityFromValue(data.visibility),
  };
}

export async function setMemberAffiliation(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  relationship: string,
): Promise<MemberAffiliation> {
  if (!isAffiliationRelationship(relationship)) {
    throw new Error("Invalid member affiliation relationship.");
  }

  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    throw new Error("Unable to save member affiliation.");
  }

  const { data, error } = await supabase
    .from(tableForEntryType(entryType))
    .upsert(
      {
        user_id: userId,
        [idColumnForEntryType(entryType)]: organizationId,
        relationship,
        visibility: "organization_page",
      },
      {
        onConflict: `user_id,${idColumnForEntryType(entryType)}`,
      },
    )
    .select("relationship, visibility")
    .single();

  if (error || !data || !isAffiliationRelationship(String(data.relationship))) {
    throw new Error("Unable to save member affiliation.");
  }

  return {
    relationship: data.relationship as MemberAffiliationRelationship,
    visibility: affiliationVisibilityFromValue(data.visibility),
  };
}

export async function removeMemberAffiliation(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<void> {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    return;
  }

  const { error } = await supabase
    .from(tableForEntryType(entryType))
    .delete()
    .eq("user_id", userId)
    .eq(idColumnForEntryType(entryType), organizationId);

  if (error) {
    throw new Error("Unable to remove member affiliation.");
  }
}

export async function listMemberAffiliations(
  supabase: SupabaseClient,
  userId: string,
  options: { includePrivate?: boolean } = {},
): Promise<MemberAffiliatedOrganization[]> {
  let spacesQuery = supabase
    .from("spaces_member_affiliations")
    .select("created_at, updated_at, relationship, visibility, space_id")
    .eq("user_id", userId);
  let initiativesQuery = supabase
    .from("initiatives_member_affiliations")
    .select("created_at, updated_at, relationship, visibility, initiative_id")
    .eq("user_id", userId);

  if (options.includePrivate === false) {
    spacesQuery = spacesQuery.eq("visibility", "organization_page");
    initiativesQuery = initiativesQuery.eq("visibility", "organization_page");
  }

  const [spacesResult, initiativesResult] = await Promise.all([spacesQuery, initiativesQuery]);

  if (spacesResult.error && !isUnavailableAffiliationsTableError(spacesResult.error)) {
    throw new Error("Unable to load member affiliations.");
  }

  if (initiativesResult.error && !isUnavailableAffiliationsTableError(initiativesResult.error)) {
    throw new Error("Unable to load member affiliations.");
  }

  const rows: AffiliationRow[] = [
    ...(spacesResult.error ? [] : (spacesResult.data ?? []))
      .filter((row) => isAffiliationRelationship(String(row.relationship)))
      .map((row) => ({
        entry_id: String(row.space_id),
        entry_type: "space" as const,
        relationship: row.relationship as MemberAffiliationRelationship,
        visibility: affiliationVisibilityFromValue(row.visibility),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      })),
    ...(initiativesResult.error ? [] : (initiativesResult.data ?? []))
      .filter((row) => isAffiliationRelationship(String(row.relationship)))
      .map((row) => ({
        entry_id: String(row.initiative_id),
        entry_type: "initiative" as const,
        relationship: row.relationship as MemberAffiliationRelationship,
        visibility: affiliationVisibilityFromValue(row.visibility),
        created_at: String(row.created_at),
        updated_at: String(row.updated_at),
      })),
  ];

  const rowsById = new Map(rows.map((row) => [row.entry_id, row] as const));
  const ids = [...rowsById.keys()];

  if (ids.length === 0) {
    return [];
  }

  const { data: organizations, error: organizationsError } = await supabase
    .from("directory_entries")
    .select(
      `
        id, slug, name, acronym, organization_legal_form, entry_type,
        primary_category, categories, neighborhood, city,
        description, public_position_status, religious_affiliation_status,
        location_visibility, location_area, latitude, longitude, status
      `,
    )
    .in("id", ids)
    .eq("status", "approved");

  if (organizationsError) {
    throw new Error("Unable to load member affiliations.");
  }

  return ((organizations ?? []) as AffiliatedOrganizationRow[])
    .map((row) => {
      const affiliation = rowsById.get(row.id);

      return affiliation ? mapAffiliatedOrganizationRow(row, affiliation) : null;
    })
    .filter((row): row is MemberAffiliatedOrganization => row !== null)
    .sort((first, second) => second.updatedAt.localeCompare(first.updatedAt));
}

// Identity data is returned only after validating the request client's user.
export async function getOrganizationConnections(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<PublicMemberAffiliationStats> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { members: [], total: 0 };
  }

  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    return { members: [], total: 0 };
  }

  const rows: Array<{
    relationship: MemberAffiliationRelationship;
    userId: string;
    visibility: MemberAffiliationVisibility;
  }> = [];
  const pageSize = 500;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from(tableForEntryType(entryType))
      .select("relationship, user_id, visibility")
      .eq(idColumnForEntryType(entryType), organizationId)
      .order("user_id")
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error("Unable to load organization connections.", { cause: error });
    }

    for (const row of data ?? []) {
      if (isAffiliationRelationship(row.relationship)) {
        rows.push({
          relationship: row.relationship,
          userId: String(row.user_id),
          visibility: affiliationVisibilityFromValue(row.visibility),
        });
      }
    }

    if (!data || data.length < pageSize) {
      break;
    }
  }

  // Representation is separate from self-declared affiliations. Resolve only the
  // approved entry's representatives, and project only the identity fields needed here.
  const representativeUserIds = await getRepresentativeUserIds(organizationId);
  const representatives = new Set(representativeUserIds);
  const summary = summarizeAffiliationConnections(rows, representativeUserIds);
  const profileIds = [...new Set(rows.map((row) => row.userId))];
  const profilesById = new Map<string, { avatarUrl: string | null; displayName: string }>();

  for (let offset = 0; offset < profileIds.length; offset += pageSize) {
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, avatar_url, display_name")
      .in("id", profileIds.slice(offset, offset + pageSize));

    if (error) {
      throw new Error("Unable to load connected profiles.", { cause: error });
    }

    for (const profile of profiles ?? []) {
      profilesById.set(String(profile.id), {
        avatarUrl: String(profile.avatar_url ?? "").trim() || null,
        displayName: String(profile.display_name ?? "").trim(),
      });
    }
  }

  if (representativeUserIds.length > 0) {
    // RLS for affiliation profiles does not cover representatives without an affiliation.
    // This narrow server-only read follows the auth and approved-entry checks.
    const { data: representativeProfiles, error } = await createSupabaseAdminClient()
      .from("profiles")
      .select("id, avatar_url, display_name")
      .in("id", representativeUserIds);

    if (error) {
      throw new Error("Unable to load organization representatives.", { cause: error });
    }

    for (const profile of representativeProfiles ?? []) {
      profilesById.set(String(profile.id), {
        avatarUrl: String(profile.avatar_url ?? "").trim() || null,
        displayName: String(profile.display_name ?? "").trim(),
      });
    }
  }

  const members: PublicMemberAffiliationStats["members"] = rows.map((row) => ({
    avatarUrl: profilesById.get(row.userId)?.avatarUrl ?? null,
    connectionRole: representatives.has(row.userId) ? "owner" : undefined,
    displayName: profilesById.get(row.userId)?.displayName ?? "",
    relationship: row.relationship,
    userId: row.userId,
    visibility: row.visibility,
  }));
  const affiliatedUserIds = new Set(members.map((member) => member.userId));

  members.unshift(
    ...representativeUserIds
      .filter((userId) => !affiliatedUserIds.has(userId))
      .map((userId) => ({
        avatarUrl: profilesById.get(userId)?.avatarUrl ?? null,
        connectionRole: "owner" as const,
        displayName: profilesById.get(userId)?.displayName ?? "",
        relationship: "member" as const,
        userId,
        visibility: "organization_page" as const,
      })),
  );

  return {
    members,
    total: summary.total,
  };
}
