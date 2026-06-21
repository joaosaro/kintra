import { resolveLocalizedValue } from "~/lib/organizations/localized-content";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";
import type { OrganizationSummary, CategoryKey } from "~/lib/organizations/types";

type SavedRow = {
  saved_at: string;
  organizations: {
    slug: string;
    name: string;
    name_en: string | null;
    name_pt: string | null;
    organization_legal_form: string | null;
    organization_type: string | null;
    primary_category: string;
    categories: string[];
    neighborhood: string;
    city: string;
    short_description: string;
    short_description_en: string | null;
    short_description_pt: string | null;
    latitude: number | null;
    longitude: number | null;
  };
};

function mapSavedRow(
  row: SavedRow,
  locale: SupportedLocale,
): OrganizationSummary & { savedAt: string } {
  const org = row.organizations;
  const name = resolveLocalizedValue(locale, { en: org.name_en, pt: org.name_pt }, org.name);
  const shortDescription = resolveLocalizedValue(
    locale,
    { en: org.short_description_en, pt: org.short_description_pt },
    org.short_description,
  );

  return {
    slug: org.slug,
    name: name.value,
    nameFallbackLocale: name.fallbackLocale,
    logoUrl: null,
    organizationLegalForm:
      org.organization_legal_form as OrganizationSummary["organizationLegalForm"],
    organizationType: org.organization_type as OrganizationSummary["organizationType"],
    primaryCategory: org.primary_category as CategoryKey,
    categories: org.categories ?? [],
    neighborhood: org.neighborhood ?? "",
    city: org.city ?? "",
    shortDescription: shortDescription.value,
    shortDescriptionFallbackLocale: shortDescription.fallbackLocale,
    location:
      org.latitude != null && org.longitude != null
        ? { latitude: org.latitude, longitude: org.longitude }
        : null,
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
  locale: SupportedLocale = "pt",
): Promise<Array<OrganizationSummary & { savedAt: string }>> {
  const { data, error } = await supabase
    .from("saved_organizations")
    .select(
      `
      saved_at,
      organizations!inner(
        slug, name, name_pt, name_en, organization_legal_form, organization_type,
        primary_category, categories, neighborhood, city,
        short_description, short_description_pt, short_description_en,
        latitude, longitude, status
      )
    `,
    )
    .eq("user_id", userId)
    .eq("organizations.status", "approved")
    .order("saved_at", { ascending: false });

  if (error) {
    throw new Error("Unable to load saved organizations.");
  }

  return (data ?? []).map((row) => mapSavedRow(row as unknown as SavedRow, locale));
}
