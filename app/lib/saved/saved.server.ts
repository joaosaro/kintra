import { projectPublicLocation } from "~/lib/organizations/location-privacy";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationSummary, CategoryKey } from "~/lib/organizations/types";

type SavedRow = {
  saved_at: string;
  entry_id: string;
  entry_type: "space" | "initiative";
};

type SavedOrganizationRow = {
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

async function getEntryType(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<"space" | "initiative" | null> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, entry_type")
    .eq("id", organizationId)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data.entry_type === "space" || data.entry_type === "initiative" ? data.entry_type : null;
}

function savedTableForEntryType(type: "space" | "initiative") {
  return type === "space" ? "spaces_saved" : "initiatives_saved";
}

function savedIdColumnForEntryType(type: "space" | "initiative") {
  return type === "space" ? "space_id" : "initiative_id";
}

function mapSavedRow(
  row: SavedOrganizationRow,
  savedAt: string,
): OrganizationSummary & { savedAt: string } {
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
    savedAt,
  };
}

export async function isOrganizationSaved(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<boolean> {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    return false;
  }

  const { data } = await supabase
    .from(savedTableForEntryType(entryType))
    .select(savedIdColumnForEntryType(entryType))
    .eq("user_id", userId)
    .eq(savedIdColumnForEntryType(entryType), organizationId)
    .maybeSingle();

  return data !== null;
}

export async function saveOrganization(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<void> {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    throw new Error("Unable to save organization.");
  }

  const { error } = await supabase.from(savedTableForEntryType(entryType)).upsert(
    {
      user_id: userId,
      [savedIdColumnForEntryType(entryType)]: organizationId,
    },
    {
      ignoreDuplicates: true,
      onConflict: `user_id,${savedIdColumnForEntryType(entryType)}`,
    },
  );

  if (error) {
    throw new Error("Unable to save organization.");
  }
}

export async function unsaveOrganization(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<void> {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    return;
  }

  const { error } = await supabase
    .from(savedTableForEntryType(entryType))
    .delete()
    .eq("user_id", userId)
    .eq(savedIdColumnForEntryType(entryType), organizationId);

  if (error) {
    throw new Error("Unable to unsave organization.");
  }
}

export async function listSavedOrganizationSlugs(
  supabase: SupabaseClient,
  userId: string,
): Promise<string[]> {
  const [spacesResult, initiativesResult] = await Promise.all([
    supabase.from("spaces_saved").select("saved_at, space_id").eq("user_id", userId),
    supabase.from("initiatives_saved").select("saved_at, initiative_id").eq("user_id", userId),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    throw new Error("Unable to load saved organizations.");
  }

  const ids = [
    ...(spacesResult.data ?? []).map((row) => String(row.space_id)),
    ...(initiativesResult.data ?? []).map((row) => String(row.initiative_id)),
  ];

  if (ids.length === 0) {
    return [];
  }

  const { data: organizations, error: organizationsError } = await supabase
    .from("directory_entries")
    .select("slug")
    .in("id", ids)
    .eq("status", "approved");

  if (organizationsError) {
    throw new Error("Unable to load saved organizations.");
  }

  return (organizations ?? []).map((row) => String(row.slug));
}

export async function listSavedOrganizations(
  supabase: SupabaseClient,
  userId: string,
): Promise<Array<OrganizationSummary & { savedAt: string }>> {
  const [spacesResult, initiativesResult] = await Promise.all([
    supabase.from("spaces_saved").select("saved_at, space_id").eq("user_id", userId),
    supabase.from("initiatives_saved").select("saved_at, initiative_id").eq("user_id", userId),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    throw new Error("Unable to load saved organizations.");
  }

  const savedRows: SavedRow[] = [
    ...(spacesResult.data ?? []).map((row) => ({
      entry_id: String(row.space_id),
      entry_type: "space" as const,
      saved_at: String(row.saved_at),
    })),
    ...(initiativesResult.data ?? []).map((row) => ({
      entry_id: String(row.initiative_id),
      entry_type: "initiative" as const,
      saved_at: String(row.saved_at),
    })),
  ];
  const savedAtById = new Map(
    savedRows.map((row) => [String(row.entry_id), String(row.saved_at)] as const),
  );
  const ids = [...savedAtById.keys()];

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
    throw new Error("Unable to load saved organizations.");
  }

  return ((organizations ?? []) as SavedOrganizationRow[])
    .map((row) => mapSavedRow(row, savedAtById.get(row.id) ?? ""))
    .sort((first, second) => second.savedAt.localeCompare(first.savedAt));
}
