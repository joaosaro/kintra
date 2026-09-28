import { projectPublicLocation } from "~/lib/organizations/location-privacy";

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
  relationships: Array<{
    count: number;
    relationship: MemberAffiliationRelationship;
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
  ownerUserId: string | null,
) {
  const counts = new Map<MemberAffiliationRelationship, number>();

  for (const row of rows) {
    counts.set(row.relationship, (counts.get(row.relationship) ?? 0) + 1);
  }

  if (ownerUserId && !rows.some((row) => row.userId === ownerUserId)) {
    counts.set("member", (counts.get("member") ?? 0) + 1);
  }

  const ownerIsAdditionalConnection = Boolean(
    ownerUserId && !rows.some((row) => row.userId === ownerUserId),
  );

  return {
    total: rows.length + (ownerIsAdditionalConnection ? 1 : 0),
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
    latitude: row.latitude,
    longitude: row.longitude,
    seed: row.slug,
    visibility:
      row.location_visibility === "exact" ||
      row.location_visibility === "approximate" ||
      row.location_visibility === "neighborhood_only"
        ? row.location_visibility
        : null,
  });

  const summary = summarizeAffiliationConnections(rows, ownerUserId);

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
        location_visibility, latitude, longitude, status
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

export async function getPublicMemberAffiliationStats(
  supabase: SupabaseClient,
  organizationId: string,
  options: { includePrivate?: boolean; ownerUserId?: string | null } = {},
): Promise<PublicMemberAffiliationStats> {
  const [spacesResult, initiativesResult] = await Promise.all([
    supabase
      .from("spaces_member_affiliations")
      .select("relationship, user_id, visibility")
      .eq("space_id", organizationId),
    supabase
      .from("initiatives_member_affiliations")
      .select("relationship, user_id, visibility")
      .eq("initiative_id", organizationId),
  ]);

  if (
    (spacesResult.error && initiativesResult.error) ||
    (!spacesResult.data && !initiativesResult.data)
  ) {
    return { members: [], relationships: [], total: 0 };
  }

  const data = [...(spacesResult.data ?? []), ...(initiativesResult.data ?? [])];

  const counts = new Map<MemberAffiliationRelationship, number>();
  const rows = data
    .map((row) => {
      const relationship = String(row.relationship ?? "");

      if (!isAffiliationRelationship(relationship)) {
        return null;
      }

      return {
        relationship,
        userId: String(row.user_id ?? ""),
        visibility: affiliationVisibilityFromValue(row.visibility),
      };
    })
    .filter(
      (
        row,
      ): row is {
        relationship: MemberAffiliationRelationship;
        userId: string;
        visibility: MemberAffiliationVisibility;
      } => row !== null && row.userId.length > 0,
    );

  for (const row of rows) {
    counts.set(row.relationship, (counts.get(row.relationship) ?? 0) + 1);
  }

  const ownerUserId = options.ownerUserId ?? null;
  const profileIds = [
    ...new Set([...rows.map((row) => row.userId), ...(ownerUserId ? [ownerUserId] : [])]),
  ].slice(0, 12);
  const profilesById = new Map<string, { avatarUrl: string | null; displayName: string }>();

  if (profileIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, avatar_url, display_name")
      .in("id", profileIds);

    for (const profile of profiles ?? []) {
      const id = String(profile.id ?? "");
      const avatarUrl = String(profile.avatar_url ?? "").trim() || null;
      const displayName = String(profile.display_name ?? "").trim();

      if (id && displayName) {
        profilesById.set(id, { avatarUrl, displayName });
      }
    }
  }

  const members = rows
    .filter((row) => profilesById.has(row.userId))
    .slice(0, 8)
    .map((row) => {
      const profile = profilesById.get(row.userId);

      return {
        avatarUrl: profile?.avatarUrl ?? null,
        connectionRole: row.userId === ownerUserId ? ("owner" as const) : undefined,
        displayName: profile?.displayName ?? "",
        relationship: row.relationship,
        userId: row.userId,
        visibility: row.visibility,
      };
    });

  if (
    ownerUserId &&
    profilesById.has(ownerUserId) &&
    !members.some((row) => row.userId === ownerUserId)
  ) {
    const profile = profilesById.get(ownerUserId);

    members.unshift({
      avatarUrl: profile?.avatarUrl ?? null,
      connectionRole: "owner",
      displayName: profile?.displayName ?? "",
      relationship: "member",
      userId: ownerUserId,
      visibility: "organization_page",
    });
  }

  return {
    members: members.slice(0, 8),
    relationships: [...summary.relationships.entries()]
      .map(([relationship, count]) => ({ count, relationship }))
      .sort((first, second) => second.count - first.count),
    total: summary.total,
  };
}
