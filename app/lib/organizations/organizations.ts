import { projectPublicLocation } from "./location-privacy";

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

const summaryFields = `
  slug,
  name,
  organization_legal_form,
  organization_type,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  location_visibility,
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
  entrance_criteria,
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
type LocationVisibility = "exact" | "approximate" | "neighborhood_only";
function isMissingOrganizationColumns(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    (error.message.includes("organization_type") ||
      error.message.includes("organization_legal_form") ||
      error.message.includes("entrance_criteria") ||
      error.message.includes("location_visibility") ||
      error.message.includes("owner_user_id"))
  );
}

function organizationTypeFromRow(row: DatabaseRow): OrganizationType {
  return row.organization_type === "space" || row.organization_type === "initiative"
    ? row.organization_type
    : "initiative";
}

function locationVisibilityFromRow(row: DatabaseRow): LocationVisibility | null {
  return row.location_visibility === "exact" ||
    row.location_visibility === "approximate" ||
    row.location_visibility === "neighborhood_only"
    ? row.location_visibility
    : null;
}

function mapSummary(row: DatabaseRow): OrganizationSummary {
  const projection = projectPublicLocation({
    latitude: row.latitude == null ? null : Number(row.latitude),
    longitude: row.longitude == null ? null : Number(row.longitude),
    seed: String(row.slug ?? row.id ?? ""),
    visibility: locationVisibilityFromRow(row),
  });

  return {
    slug: String(row.slug),
    name: String(row.name ?? ""),
    logoUrl: null,
    organizationLegalForm: (row.organization_legal_form as OrganizationLegalForm | null) ?? null,
    organizationType: organizationTypeFromRow(row),
    primaryCategory: row.primary_category as CategoryKey,
    categories: (row.categories as string[]) ?? [],
    neighborhood: String(row.neighborhood ?? ""),
    city: String(row.city ?? ""),
    shortDescription: String(row.short_description ?? ""),
    location: projection.location,
  };
}

function mapDetail(
  row: DatabaseRow,
  {
    heroImageUrl = null,
    heroImageUrls = heroImageUrl ? [heroImageUrl] : [],
    logoUrl = null,
  }: { heroImageUrl?: string | null; heroImageUrls?: string[]; logoUrl?: string | null } = {},
): OrganizationDetail {
  const projection = projectPublicLocation({
    address: String(row.address ?? ""),
    latitude: row.latitude == null ? null : Number(row.latitude),
    longitude: row.longitude == null ? null : Number(row.longitude),
    postalCode: String(row.postal_code ?? ""),
    seed: String(row.slug ?? row.id ?? ""),
    visibility: locationVisibilityFromRow(row),
  });

  return {
    ...mapSummary(row),
    heroImageUrl,
    heroImageUrls,
    logoUrl,
    id: String(row.id),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : null,
    acronym: String(row.acronym ?? ""),
    description: String(row.description ?? ""),
    entranceCriteria: row.entrance_criteria ? String(row.entrance_criteria) : null,
    organizationLegalForm:
      (row.organization_legal_form as OrganizationDetail["organizationLegalForm"]) ?? null,
    activityLabel: row.activity_label ? String(row.activity_label) : undefined,
    hoursLabel: row.hours_label ? String(row.hours_label) : undefined,
    address: projection.address,
    postalCode: projection.postalCode,
    websiteUrl: String(row.website_url ?? ""),
    email: String(row.contact_email || row.email || ""),
    phone: String(row.phone ?? ""),
    tags: (row.tags as string[]) ?? [],
    quote: String(row.quote ?? ""),
    publicPositionStatus: (row.public_position_status as PublicPositionStatus | null) ?? null,
    publicPositionText: row.public_position_text ? String(row.public_position_text) : null,
    activities: (row.activities as OrganizationDetail["activities"]) ?? [],
    supportOptions: (row.support_options as OrganizationDetail["supportOptions"]) ?? [],
    recommendations: (row.recommendations as OrganizationDetail["recommendations"]) ?? [],
  };
}

export async function listOrganizations(
  supabase: SupabaseClient,
  filters: OrganizationFilters = {},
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
        `neighborhood.ilike.%${search}%`,
        `short_description.ilike.%${search}%`,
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
  const organizations = rows.map(mapSummary);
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

  return mapDetail(row, {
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
