import { projectPublicLocation } from "~/lib/organizations/location-privacy";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationSummary, CategoryKey } from "~/lib/organizations/types";

type SavedRow = {
  saved_at: string;
  organization_id: string;
};

type SavedOrganizationRow = {
  id: string;
  slug: string;
  name: string;
  acronym: string | null;
  organization_legal_form: string | null;
  organization_type: string;
  primary_category: string;
  categories: string[];
  neighborhood: string;
  city: string;
  description: string;
  location_visibility: string | null;
  latitude: number | null;
  longitude: number | null;
};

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
      row.organization_type === "space" || row.organization_type === "initiative"
        ? row.organization_type
        : "initiative",
    primaryCategory: row.primary_category as CategoryKey,
    categories: row.categories ?? [],
    neighborhood: row.neighborhood ?? "",
    city: row.city ?? "",
    description: row.description,
    location: projection.location,
    isUmbrella: false,
    umbrella: null,
    savedAt,
  };
}

export async function isOrganizationSaved(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from("saved_organizations")
    .select("organization_id")
    .eq("user_id", userId)
    .eq("organization_id", organizationId)
    .maybeSingle();

  return data !== null;
}

export async function saveOrganization(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<void> {
  const { error } = await supabase
    .from("saved_organizations")
    .upsert({ user_id: userId, organization_id: organizationId });

  if (error) {
    throw new Error("Unable to save organization.");
  }
}

export async function unsaveOrganization(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<void> {
  const { error } = await supabase
    .from("saved_organizations")
    .delete()
    .eq("user_id", userId)
    .eq("organization_id", organizationId);

  if (error) {
    throw new Error("Unable to unsave organization.");
  }
}

export async function listSavedOrganizationSlugs(
  supabase: SupabaseClient,
  userId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("saved_organizations")
    .select("organization_id")
    .eq("user_id", userId);

  if (error) {
    throw new Error("Unable to load saved organizations.");
  }

  const ids = (data ?? []).map((row) => String(row.organization_id));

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
  const { data, error } = await supabase
    .from("saved_organizations")
    .select("saved_at, organization_id")
    .eq("user_id", userId)
    .order("saved_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load saved organizations.");
  }

  const savedRows = (data ?? []) as SavedRow[];
  const savedAtById = new Map(
    savedRows.map((row) => [String(row.organization_id), String(row.saved_at)] as const),
  );
  const ids = [...savedAtById.keys()];

  if (ids.length === 0) {
    return [];
  }

  const { data: organizations, error: organizationsError } = await supabase
    .from("directory_entries")
    .select(
      `
        id, slug, name, acronym, organization_legal_form, organization_type,
        primary_category, categories, neighborhood, city,
        description,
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
