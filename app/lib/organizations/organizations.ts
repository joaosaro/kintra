import { resolveLocalizedValue } from "./localized-content";

import type {
  CategoryKey,
  OrganizationDetail,
  OrganizationFilters,
  OrganizationLegalForm,
  OrganizationSummary,
  OrganizationType,
  PublicPositionStatus,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";

const summaryFields = `
  slug,
  name,
  name_pt,
  name_en,
  organization_legal_form,
  organization_type,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  short_description_pt,
  short_description_en,
  latitude,
  longitude,
  logo_object_path
`;

const legacySummaryFields = `
  slug,
  name,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  latitude,
  longitude,
  logo_object_path
`;

const detailFields = `
  ${summaryFields},
  id,
  owner_user_id,
  acronym,
  description,
  description_pt,
  description_en,
  entrance_criteria,
  entrance_criteria_pt,
  entrance_criteria_en,
  organization_legal_form,
  activity_label,
  hours_label,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  tags,
  quote,
  public_position_status,
  public_position_text,
  public_position_text_pt,
  public_position_text_en,
  logo_object_path,
  activities,
  support_options,
  recommendations
`;

const legacyDetailFields = `
  ${legacySummaryFields},
  id,
  acronym,
  description,
  activity_label,
  hours_label,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  tags,
  quote,
  public_position_status,
  public_position_text,
  logo_object_path,
  activities,
  support_options,
  recommendations
`;

type DatabaseRow = Record<string, unknown>;

function isMissingOrganizationColumns(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    (error.message.includes("organization_type") ||
      error.message.includes("organization_legal_form") ||
      error.message.includes("name_pt") ||
      error.message.includes("entrance_criteria") ||
      error.message.includes("owner_user_id"))
  );
}

function mapSummary(row: DatabaseRow, locale: SupportedLocale): OrganizationSummary {
  const name = resolveLocalizedValue(locale, { en: row.name_en, pt: row.name_pt }, row.name);
  const shortDescription = resolveLocalizedValue(
    locale,
    { en: row.short_description_en, pt: row.short_description_pt },
    row.short_description,
  );

  return {
    slug: String(row.slug),
    name: name.value,
    nameFallbackLocale: name.fallbackLocale,
    logoUrl: null,
    organizationLegalForm: (row.organization_legal_form as OrganizationLegalForm | null) ?? null,
    organizationType: (row.organization_type as OrganizationType | null) ?? null,
    primaryCategory: row.primary_category as CategoryKey,
    categories: (row.categories as string[]) ?? [],
    neighborhood: String(row.neighborhood ?? ""),
    city: String(row.city ?? ""),
    shortDescription: shortDescription.value,
    shortDescriptionFallbackLocale: shortDescription.fallbackLocale,
    location:
      row.latitude != null && row.longitude != null
        ? { latitude: Number(row.latitude), longitude: Number(row.longitude) }
        : null,
  };
}

function mapDetail(
  row: DatabaseRow,
  locale: SupportedLocale,
  {
    heroImageUrl = null,
    heroImageUrls = heroImageUrl ? [heroImageUrl] : [],
    logoUrl = null,
  }: { heroImageUrl?: string | null; heroImageUrls?: string[]; logoUrl?: string | null } = {},
): OrganizationDetail {
  const description = resolveLocalizedValue(
    locale,
    { en: row.description_en, pt: row.description_pt },
    row.description,
  );
  const entranceCriteria = resolveLocalizedValue(
    locale,
    { en: row.entrance_criteria_en, pt: row.entrance_criteria_pt },
    row.entrance_criteria,
  );
  const publicPositionText = resolveLocalizedValue(
    locale,
    { en: row.public_position_text_en, pt: row.public_position_text_pt },
    row.public_position_text,
  );

  return {
    ...mapSummary(row, locale),
    heroImageUrl,
    heroImageUrls,
    logoUrl,
    id: String(row.id),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : null,
    acronym: String(row.acronym ?? ""),
    nameEn: String(row.name_en ?? ""),
    namePt: String(row.name_pt ?? ""),
    description: description.value,
    descriptionEn: String(row.description_en ?? ""),
    descriptionPt: String(row.description_pt ?? ""),
    descriptionFallbackLocale: description.fallbackLocale,
    entranceCriteria: entranceCriteria.value || null,
    entranceCriteriaEn: row.entrance_criteria_en ? String(row.entrance_criteria_en) : null,
    entranceCriteriaPt: row.entrance_criteria_pt ? String(row.entrance_criteria_pt) : null,
    entranceCriteriaFallbackLocale: entranceCriteria.fallbackLocale,
    organizationLegalForm:
      (row.organization_legal_form as OrganizationDetail["organizationLegalForm"]) ?? null,
    activityLabel: row.activity_label ? String(row.activity_label) : undefined,
    hoursLabel: row.hours_label ? String(row.hours_label) : undefined,
    address: String(row.address ?? ""),
    postalCode: String(row.postal_code ?? ""),
    websiteUrl: String(row.website_url ?? ""),
    email: String(row.contact_email || row.email || ""),
    phone: String(row.phone ?? ""),
    tags: (row.tags as string[]) ?? [],
    quote: String(row.quote ?? ""),
    publicPositionStatus:
      (row.public_position_status as PublicPositionStatus | null) ?? "none_disclosed",
    publicPositionText: publicPositionText.value || null,
    publicPositionTextEn: row.public_position_text_en ? String(row.public_position_text_en) : null,
    publicPositionTextPt: row.public_position_text_pt ? String(row.public_position_text_pt) : null,
    publicPositionTextFallbackLocale: publicPositionText.fallbackLocale,
    activities: (row.activities as OrganizationDetail["activities"]) ?? [],
    supportOptions: (row.support_options as OrganizationDetail["supportOptions"]) ?? [],
    recommendations: (row.recommendations as OrganizationDetail["recommendations"]) ?? [],
  };
}

export async function listOrganizations(
  supabase: SupabaseClient,
  filters: OrganizationFilters = {},
  locale: SupportedLocale = "pt",
): Promise<OrganizationSummary[]> {
  let query = supabase.from("organizations").select(summaryFields).eq("status", "approved");

  if (filters.category && filters.category !== "all") {
    query = query.eq("primary_category", filters.category);
  }

  if (filters.organizationLegalForm && filters.organizationLegalForm !== "all") {
    query = query.eq("organization_legal_form", filters.organizationLegalForm);
  }

  if (filters.organizationType && filters.organizationType !== "all") {
    query = query.eq("organization_type", filters.organizationType);
  }

  const search = filters.query?.trim();

  if (search) {
    query = query.or(
      [
        `name.ilike.%${search}%`,
        `name_pt.ilike.%${search}%`,
        `name_en.ilike.%${search}%`,
        `neighborhood.ilike.%${search}%`,
        `short_description.ilike.%${search}%`,
        `short_description_pt.ilike.%${search}%`,
        `short_description_en.ilike.%${search}%`,
      ].join(","),
    );
  }

  let data: DatabaseRow[] | null = null;
  let error: { message: string } | null = null;

  {
    const result = await query.order("name");
    data = (result.data ?? null) as DatabaseRow[] | null;
    error = result.error;
  }

  if (error && isMissingOrganizationColumns(error)) {
    let legacyQuery = supabase
      .from("organizations")
      .select(legacySummaryFields)
      .eq("status", "approved");

    if (filters.category && filters.category !== "all") {
      legacyQuery = legacyQuery.eq("primary_category", filters.category);
    }

    const search = filters.query?.trim();

    if (search) {
      legacyQuery = legacyQuery.or(
        [
          `name.ilike.%${search}%`,
          `neighborhood.ilike.%${search}%`,
          `short_description.ilike.%${search}%`,
        ].join(","),
      );
    }

    const legacyResult = await legacyQuery.order("name");
    data = (legacyResult.data ?? null) as DatabaseRow[] | null;
    error = legacyResult.error;
  }

  if (error) {
    throw new Error(`Unable to load organizations: ${error.message}`);
  }
  const rows = data ?? [];
  const organizations = rows.map((row) => mapSummary(row, locale));
  const logoRows = rows
    .map((row, index) => ({
      index,
      objectPath: row.logo_object_path ? String(row.logo_object_path) : null,
    }))
    .filter((entry): entry is { index: number; objectPath: string } => entry.objectPath !== null);

  if (logoRows.length === 0) {
    return organizations;
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from("submission-photos")
    .createSignedUrls(
      logoRows.map((entry) => entry.objectPath),
      60 * 15,
    );

  if (signedError || !signed) {
    return organizations;
  }

  for (const [signedIndex, entry] of logoRows.entries()) {
    organizations[entry.index].logoUrl = signed[signedIndex]?.signedUrl ?? null;
  }

  return organizations;
}

async function getOrganizationHeroImageUrls(supabase: SupabaseClient, organizationId: string) {
  const { data, error } = await supabase
    .from("organization_photos")
    .select("object_path")
    .eq("organization_id", organizationId)
    .order("sort_order")
    .limit(2);

  if (error || !data || data.length === 0) {
    return [];
  }

  const objectPaths = data
    .map((row) => (row.object_path ? String(row.object_path) : null))
    .filter((objectPath): objectPath is string => Boolean(objectPath));

  if (objectPaths.length === 0) {
    return [];
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from("submission-photos")
    .createSignedUrls(objectPaths, 60 * 15);

  if (signedError || !signed) {
    return [];
  }

  return signed
    .map((entry) => entry?.signedUrl ?? null)
    .filter((signedUrl): signedUrl is string => Boolean(signedUrl));
}

export async function getOrganizationBySlug(
  supabase: SupabaseClient,
  slug: string,
  locale: SupportedLocale = "pt",
): Promise<OrganizationDetail | null> {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .select(detailFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingOrganizationColumns(error)) {
    const legacyResult = await supabase
      .from("organizations")
      .select(legacyDetailFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (legacyResult.data ?? null) as DatabaseRow | null;
    error = legacyResult.error;
  }

  if (error) {
    throw new Error("Unable to load organization.");
  }

  if (!data) {
    return null;
  }

  const row = data;
  const objectPath = row.logo_object_path ? String(row.logo_object_path) : null;
  const organizationId = String(row.id);
  const [heroImageUrls, logoUrl] = await Promise.all([
    getOrganizationHeroImageUrls(supabase, organizationId),
    objectPath
      ? supabase.storage
          .from("submission-photos")
          .createSignedUrl(objectPath, 60 * 15)
          .then(({ data: signed, error: signedError }) =>
            signedError || !signed?.signedUrl ? null : signed.signedUrl,
          )
      : Promise.resolve(null),
  ]);

  if (objectPath && !logoUrl) {
    throw new Error("Unable to load organization.");
  }

  return mapDetail(row, locale, {
    heroImageUrl: heroImageUrls[0] ?? null,
    heroImageUrls,
    logoUrl,
  });
}

export async function updateOrganizationProfileContent(
  supabase: SupabaseClient,
  id: string,
  values: {
    activities?: OrganizationDetail["activities"];
    quote?: string | null;
    supportOptions?: OrganizationDetail["supportOptions"];
  },
) {
  const payload: Record<string, unknown> = {};

  if (values.activities) {
    payload.activities = values.activities;
  }

  if ("quote" in values) {
    payload.quote = values.quote;
  }

  if (values.supportOptions) {
    payload.support_options = values.supportOptions;
  }

  const { data, error } = await supabase
    .from("organizations")
    .update(payload)
    .eq("id", id)
    .eq("status", "approved")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to save organization profile content.");
  }

  return Boolean(data);
}
