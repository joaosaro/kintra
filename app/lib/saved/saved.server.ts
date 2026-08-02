import { projectPublicLocation } from "~/lib/organizations/location-privacy";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationSummary, CategoryKey } from "~/lib/organizations/types";

type SavedRow = {
  saved_at: string;
  organizations: {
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
};

function mapSavedRow(row: SavedRow): OrganizationSummary & { savedAt: string } {
  const org = row.organizations;
  const projection = projectPublicLocation({
    latitude: org.latitude,
    longitude: org.longitude,
    seed: org.slug,
    visibility:
      org.location_visibility === "exact" ||
      org.location_visibility === "approximate" ||
      org.location_visibility === "neighborhood_only"
        ? org.location_visibility
        : null,
  });

  return {
    id: org.id,
    slug: org.slug,
    name: org.name,
    acronym: org.acronym ?? "",
    logoUrl: null,
    organizationLegalForm:
      org.organization_legal_form as OrganizationSummary["organizationLegalForm"],
    organizationType:
      org.organization_type === "space" || org.organization_type === "initiative"
        ? org.organization_type
        : "initiative",
    primaryCategory: org.primary_category as CategoryKey,
    categories: org.categories ?? [],
    neighborhood: org.neighborhood ?? "",
    city: org.city ?? "",
    description: org.description,
    location: projection.location,
    isUmbrella: false,
    umbrella: null,
    savedAt: row.saved_at,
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
    .select(`organizations!inner(slug)`)
    .eq("user_id", userId)
    .eq("organizations.status", "approved");

  if (error) {
    throw new Error("Unable to load saved organizations.");
  }

  return (data ?? []).map((row) => (row.organizations as unknown as { slug: string }).slug);
}

export async function listSavedOrganizations(
  supabase: SupabaseClient,
  userId: string,
): Promise<Array<OrganizationSummary & { savedAt: string }>> {
  const { data, error } = await supabase
    .from("saved_organizations")
    .select(
      `
      saved_at,
      organizations!inner(
        id, slug, name, acronym, organization_legal_form, organization_type,
        primary_category, categories, neighborhood, city,
        description,
        location_visibility, latitude, longitude, status
      )
    `,
    )
    .eq("user_id", userId)
    .eq("organizations.status", "approved")
    .order("saved_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load saved organizations.");
  }

  return (data ?? []).map((row) => mapSavedRow(row as unknown as SavedRow));
}
