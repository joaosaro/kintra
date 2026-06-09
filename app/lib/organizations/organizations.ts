import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrganizationDetail, OrganizationSummary } from "./types";

export async function listOrganizations(supabase: SupabaseClient): Promise<OrganizationSummary[]> {
  const { data, error } = await supabase
    .from("organizations")
    .select("slug, name, primary_category, categories, neighborhood, city, short_description, latitude, longitude")
    .order("name");

  if (error) throw error;

  return (data ?? []).map((row) => ({
    slug: row.slug,
    name: row.name,
    primaryCategory: row.primary_category,
    categories: row.categories,
    neighborhood: row.neighborhood,
    city: row.city,
    shortDescription: row.short_description,
    location:
      row.latitude != null && row.longitude != null
        ? { latitude: row.latitude, longitude: row.longitude }
        : null,
  }));
}

export async function getOrganizationBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<OrganizationDetail | null> {
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !data) return null;

  return {
    slug: data.slug,
    name: data.name,
    acronym: data.acronym ?? "",
    primaryCategory: data.primary_category,
    categories: data.categories,
    neighborhood: data.neighborhood,
    city: data.city,
    shortDescription: data.short_description,
    description: data.description,
    activityLabel: data.activity_label ?? "",
    hoursLabel: data.hours_label ?? "",
    address: data.address,
    postalCode: data.postal_code,
    websiteUrl: data.website_url ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    location:
      data.latitude != null && data.longitude != null
        ? { latitude: data.latitude, longitude: data.longitude }
        : null,
    tags: data.tags,
    quote: data.quote ?? "",
    activities: data.activities ?? [],
    supportOptions: data.support_options ?? [],
    recommendations: data.recommendations ?? [],
  };
}
