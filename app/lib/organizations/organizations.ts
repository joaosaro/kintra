import type {
  CategoryKey,
  OrganizationDetail,
  OrganizationFilters,
  OrganizationSummary,
  PublicPositionStatus,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const summaryFields = `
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
  acronym,
  description,
  activity_label,
  hours_label,
  address,
  postal_code,
  website_url,
  email,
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

function mapSummary(row: DatabaseRow): OrganizationSummary {
  return {
    slug: String(row.slug),
    name: String(row.name),
    logoUrl: null,
    primaryCategory: row.primary_category as CategoryKey,
    categories: (row.categories as string[]) ?? [],
    neighborhood: String(row.neighborhood ?? ""),
    city: String(row.city ?? ""),
    shortDescription: String(row.short_description ?? ""),
    location:
      row.latitude != null && row.longitude != null
        ? { latitude: Number(row.latitude), longitude: Number(row.longitude) }
        : null,
  };
}

function mapDetail(row: DatabaseRow, logoUrl: string | null = null): OrganizationDetail {
  return {
    ...mapSummary(row),
    logoUrl,
    id: String(row.id),
    acronym: String(row.acronym ?? ""),
    description: String(row.description ?? ""),
    activityLabel: row.activity_label ? String(row.activity_label) : undefined,
    hoursLabel: row.hours_label ? String(row.hours_label) : undefined,
    address: String(row.address ?? ""),
    postalCode: String(row.postal_code ?? ""),
    websiteUrl: String(row.website_url ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    tags: (row.tags as string[]) ?? [],
    quote: String(row.quote ?? ""),
    publicPositionStatus: (row.public_position_status as PublicPositionStatus) ?? "unknown",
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

  const { data, error } = await query.order("name");

  if (error) throw new Error(`Unable to load organizations: ${error.message}`);
  const rows = (data ?? []) as DatabaseRow[];
  const organizations = rows.map(mapSummary);
  const logoRows = rows
    .map((row, index) => ({
      index,
      objectPath: row.logo_object_path ? String(row.logo_object_path) : null,
    }))
    .filter(
      (entry): entry is { index: number; objectPath: string } => entry.objectPath !== null,
    );

  if (logoRows.length === 0) return organizations;

  const { data: signed, error: signedError } = await supabase.storage
    .from("submission-photos")
    .createSignedUrls(
      logoRows.map((entry) => entry.objectPath),
      60 * 15,
    );

  if (signedError || !signed) return organizations;

  for (const [signedIndex, entry] of logoRows.entries()) {
    organizations[entry.index].logoUrl = signed[signedIndex]?.signedUrl ?? null;
  }

  return organizations;
}

export async function getOrganizationBySlug(
  supabase: SupabaseClient,
  slug: string,
): Promise<OrganizationDetail | null> {
  const { data, error } = await supabase
    .from("organizations")
    .select(detailFields)
    .eq("slug", slug)
    .eq("status", "approved")
    .maybeSingle();

  if (error) throw new Error("Unable to load organization.");
  if (!data) return null;

  const row = data as DatabaseRow;
  const objectPath = row.logo_object_path ? String(row.logo_object_path) : null;
  if (!objectPath) return mapDetail(row);

  const { data: signed, error: signedError } = await supabase.storage
    .from("submission-photos")
    .createSignedUrl(objectPath, 60 * 15);

  if (signedError || !signed?.signedUrl) {
    throw new Error("Unable to load organization.");
  }

  return mapDetail(row, signed.signedUrl);
}
