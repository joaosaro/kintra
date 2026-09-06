import { projectPublicLocation } from "./location-privacy";

import type {
  CategoryKey,
  DirectoryEntryType,
  OrganizationDetail,
  OrganizationFilters,
  OrganizationLegalForm,
  OrganizationSummary,
  OrganizationType,
  PublicPositionStatus,
  ReligiousAffiliationStatus,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const compatibleSummaryFields = `
  id,
  slug,
  name,
  acronym,
  organization_legal_form,
  entry_type,
  primary_category,
  categories,
  neighborhood,
  city,
  description,
  updated_at,
  public_position_status,
  religious_affiliation_status,
  location_visibility,
  latitude,
  longitude,
  logo_object_path
`;

const summaryFields = `
  ${compatibleSummaryFields},
  is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases
`;

const summaryFieldsWithoutUmbrellaJoin = `
  ${compatibleSummaryFields},
  is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases
`;

const legacySummaryFields = `
  id,
  slug,
  name,
  acronym,
  primary_category,
  categories,
  neighborhood,
  city,
  description,
  updated_at,
  latitude,
  longitude,
  logo_object_path
`;

const detailFields = `
  ${summaryFields},
  id,
  owner_user_id,
  acronym,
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
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  activities,
  support_options,
  recommendations
`;

const compatibleDetailFields = `
  ${compatibleSummaryFields},
  id,
  owner_user_id,
  acronym,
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

function getErrorMessage(error: unknown) {
  if (
    typeof error !== "object" ||
    error === null ||
    !("message" in error) ||
    typeof error.message !== "string"
  ) {
    return "";
  }

  return error.message;
}

function isMissingUmbrellaColumns(error: unknown) {
  const message = getErrorMessage(error);

  return (
    message.includes("is_umbrella") ||
    message.includes("umbrella_organization_id") ||
    message.includes("umbrella_relationship_label") ||
    message.includes("umbrella_sort_order") ||
    message.includes("umbrella_aliases") ||
    message.includes("spaces_umbrella_organization_id_fkey") ||
    message.includes("initiatives_umbrella_organization_id_fkey") ||
    (message.includes("relationship") && message.includes("schema cache"))
  );
}

function isMissingUmbrellaRelationship(error: unknown) {
  const message = getErrorMessage(error);

  return (
    message.includes("spaces_umbrella_organization_id_fkey") ||
    message.includes("initiatives_umbrella_organization_id_fkey") ||
    (message.includes("relationship") && message.includes("schema cache"))
  );
}

function isMissingOrganizationColumns(error: unknown) {
  const message = getErrorMessage(error);

  return (
    message.includes("entry_type") ||
    message.includes("organization_legal_form") ||
    message.includes("entrance_criteria") ||
    message.includes("location_visibility") ||
    message.includes("public_position_status") ||
    message.includes("religious_affiliation_status") ||
    message.includes("religious_affiliation_text") ||
    message.includes("owner_user_id")
  );
}

function organizationTypeFromRow(row: DatabaseRow): DirectoryEntryType {
  if (row.entry_type === "umbrella_organization") {
    return "umbrella_organization";
  }

  return row.entry_type === "space" || row.entry_type === "initiative"
    ? row.entry_type
    : "initiative";
}

function tableForOrganizationType(type: OrganizationType) {
  return type === "space" ? "spaces" : "initiatives";
}

async function findEntryTable(
  supabase: SupabaseClient,
  id: string,
): Promise<"spaces" | "initiatives" | null> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, entry_type")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const entryType = organizationTypeFromRow(data as DatabaseRow);

  return entryType === "space" || entryType === "initiative"
    ? tableForOrganizationType(entryType)
    : null;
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

  const umbrellaRow =
    typeof row.umbrella === "object" && row.umbrella !== null
      ? Array.isArray(row.umbrella)
        ? row.umbrella[0]
        : row.umbrella
      : null;

  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name ?? ""),
    acronym: String(row.acronym ?? ""),
    logoUrl: null,
    organizationLegalForm: (row.organization_legal_form as OrganizationLegalForm | null) ?? null,
    organizationType: organizationTypeFromRow(row),
    primaryCategory: row.primary_category as CategoryKey,
    categories: (row.categories as string[]) ?? [],
    neighborhood: String(row.neighborhood ?? ""),
    city: String(row.city ?? ""),
    description: String(row.description ?? ""),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
    location: projection.location,
    isUmbrella: row.is_umbrella === true,
    publicPositionStatus: (row.public_position_status as PublicPositionStatus | null) ?? null,
    religiousAffiliationStatus:
      (row.religious_affiliation_status as ReligiousAffiliationStatus | null) ?? null,
    umbrella:
      umbrellaRow && (umbrellaRow as DatabaseRow).is_umbrella === true
        ? {
            id: String((umbrellaRow as DatabaseRow).id),
            slug: String((umbrellaRow as DatabaseRow).slug),
            name: String((umbrellaRow as DatabaseRow).name ?? ""),
            acronym: String((umbrellaRow as DatabaseRow).acronym ?? ""),
            aliases: ((umbrellaRow as DatabaseRow).umbrella_aliases as string[] | null) ?? [],
            description: String((umbrellaRow as DatabaseRow).description ?? ""),
            primaryCategory: (umbrellaRow as DatabaseRow).primary_category as CategoryKey,
            categories: ((umbrellaRow as DatabaseRow).categories as string[]) ?? [],
            logoUrl: null,
            relationshipLabel: row.umbrella_relationship_label
              ? String(row.umbrella_relationship_label)
              : null,
            sortOrder: row.umbrella_sort_order == null ? 0 : Number(row.umbrella_sort_order),
          }
        : null,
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
    religiousAffiliationStatus:
      (row.religious_affiliation_status as ReligiousAffiliationStatus | null) ?? null,
    religiousAffiliationText: row.religious_affiliation_text
      ? String(row.religious_affiliation_text)
      : null,
    activities: (row.activities as OrganizationDetail["activities"]) ?? [],
    supportOptions: (row.support_options as OrganizationDetail["supportOptions"]) ?? [],
    recommendations: (row.recommendations as OrganizationDetail["recommendations"]) ?? [],
    childSpaces: [],
  };
}

async function signSummaryLogos(
  supabase: SupabaseClient,
  rows: DatabaseRow[],
  organizations: OrganizationSummary[],
) {
  const logoRows = rows
    .flatMap((row, index) => {
      const umbrellaRow =
        typeof row.umbrella === "object" && row.umbrella !== null
          ? Array.isArray(row.umbrella)
            ? row.umbrella[0]
            : row.umbrella
          : null;

      return [
        {
          index,
          kind: "organization" as const,
          objectPath: row.logo_object_path ? String(row.logo_object_path) : null,
        },
        {
          index,
          kind: "umbrella" as const,
          objectPath:
            umbrellaRow && (umbrellaRow as DatabaseRow).logo_object_path
              ? String((umbrellaRow as DatabaseRow).logo_object_path)
              : null,
        },
      ];
    })
    .filter(
      (entry): entry is { index: number; kind: "organization" | "umbrella"; objectPath: string } =>
        entry.objectPath !== null,
    );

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
    if (entry.kind === "organization") {
      organizations[entry.index].logoUrl = signed[signedIndex]?.signedUrl ?? null;
      continue;
    }

    const umbrella = organizations[entry.index].umbrella;

    if (umbrella) {
      umbrella.logoUrl = signed[signedIndex]?.signedUrl ?? null;
    }
  }

  return organizations;
}

async function attachUmbrellaRows(supabase: SupabaseClient, rows: DatabaseRow[]) {
  const umbrellaIds = [
    ...new Set(
      rows
        .map((row) =>
          row.umbrella_organization_id == null ? null : String(row.umbrella_organization_id),
        )
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  if (umbrellaIds.length === 0) {
    return rows;
  }

  const { data, error } = await supabase
    .from("directory_entries")
    .select(
      `
        id,
        slug,
        name,
        acronym,
        primary_category,
        categories,
        description,
        logo_object_path,
        is_umbrella,
        umbrella_aliases
      `,
    )
    .in("id", umbrellaIds)
    .eq("status", "approved")
    .eq("is_umbrella", true);

  if (error || !data) {
    return rows;
  }

  const umbrellasById = new Map(
    (data as DatabaseRow[]).map((row) => [String(row.id), row] as const),
  );

  return rows.map((row) => {
    const umbrellaId =
      row.umbrella_organization_id == null ? null : String(row.umbrella_organization_id);

    if (!umbrellaId) {
      return row;
    }

    const umbrella = umbrellasById.get(umbrellaId);

    if (!umbrella) {
      return row;
    }

    return { ...row, umbrella };
  });
}

export async function listOrganizations(
  supabase: SupabaseClient,
  filters: OrganizationFilters = {},
): Promise<OrganizationSummary[]> {
  let query = supabase.from("directory_entries").select(summaryFields).eq("status", "approved");

  if (filters.category && filters.category !== "all") {
    query = query.eq("primary_category", filters.category);
  }

  if (filters.organizationLegalForm && filters.organizationLegalForm !== "all") {
    query = query.eq("organization_legal_form", filters.organizationLegalForm);
  }

  if (filters.organizationType && filters.organizationType !== "all") {
    query = query.eq("entry_type", filters.organizationType);
  }

  const search = filters.query?.trim();

  if (search) {
    query = query.or(
      [
        `name.ilike.%${search}%`,
        `neighborhood.ilike.%${search}%`,
        `description.ilike.%${search}%`,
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

  if (error && isMissingUmbrellaRelationship(error)) {
    let noJoinQuery = supabase
      .from("directory_entries")
      .select(summaryFieldsWithoutUmbrellaJoin)
      .eq("status", "approved");

    if (filters.category && filters.category !== "all") {
      noJoinQuery = noJoinQuery.eq("primary_category", filters.category);
    }

    if (filters.organizationLegalForm && filters.organizationLegalForm !== "all") {
      noJoinQuery = noJoinQuery.eq("organization_legal_form", filters.organizationLegalForm);
    }

    if (filters.organizationType && filters.organizationType !== "all") {
      noJoinQuery = noJoinQuery.eq("entry_type", filters.organizationType);
    }

    if (search) {
      noJoinQuery = noJoinQuery.or(
        [
          `name.ilike.%${search}%`,
          `neighborhood.ilike.%${search}%`,
          `description.ilike.%${search}%`,
        ].join(","),
      );
    }

    const noJoinResult = await noJoinQuery.order("name");
    data = (noJoinResult.data ?? null) as DatabaseRow[] | null;
    error = noJoinResult.error;

    if (!error && data) {
      data = await attachUmbrellaRows(supabase, data);
    }
  }

  if (error && isMissingUmbrellaColumns(error)) {
    let compatibleQuery = supabase
      .from("directory_entries")
      .select(compatibleSummaryFields)
      .eq("status", "approved");

    if (filters.category && filters.category !== "all") {
      compatibleQuery = compatibleQuery.eq("primary_category", filters.category);
    }

    if (filters.organizationLegalForm && filters.organizationLegalForm !== "all") {
      compatibleQuery = compatibleQuery.eq(
        "organization_legal_form",
        filters.organizationLegalForm,
      );
    }

    if (filters.organizationType && filters.organizationType !== "all") {
      compatibleQuery = compatibleQuery.eq("entry_type", filters.organizationType);
    }

    if (search) {
      compatibleQuery = compatibleQuery.or(
        [
          `name.ilike.%${search}%`,
          `neighborhood.ilike.%${search}%`,
          `description.ilike.%${search}%`,
        ].join(","),
      );
    }

    const compatibleResult = await compatibleQuery.order("name");
    data = (compatibleResult.data ?? null) as DatabaseRow[] | null;
    error = compatibleResult.error;
  }

  if (error && isMissingOrganizationColumns(error)) {
    let legacyQuery = supabase
      .from("directory_entries")
      .select(legacySummaryFields)
      .eq("status", "approved");

    if (filters.category && filters.category !== "all") {
      legacyQuery = legacyQuery.eq("primary_category", filters.category);
    }

    if (search) {
      legacyQuery = legacyQuery.or(
        [
          `name.ilike.%${search}%`,
          `neighborhood.ilike.%${search}%`,
          `description.ilike.%${search}%`,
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

  return signSummaryLogos(supabase, rows, organizations);
}

async function getOrganizationHeroImageUrls(supabase: SupabaseClient, organizationId: string) {
  const entryTable = await findEntryTable(supabase, organizationId);

  if (!entryTable) {
    return [];
  }

  const photoTable = entryTable === "spaces" ? "spaces_photos" : "initiatives_photos";
  const photoColumn = entryTable === "spaces" ? "space_id" : "initiative_id";

  const { data, error } = await supabase
    .from(photoTable)
    .select("object_path")
    .eq(photoColumn, organizationId)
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
      .from("directory_entries")
      .select(detailFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingUmbrellaColumns(error)) {
    const compatibleResult = await supabase
      .from("directory_entries")
      .select(compatibleDetailFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (compatibleResult.data ?? null) as DatabaseRow | null;
    error = compatibleResult.error;
  }

  if (error && isMissingOrganizationColumns(error)) {
    const legacyResult = await supabase
      .from("directory_entries")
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

  const organization = mapDetail(row, {
    heroImageUrl: heroImageUrls[0] ?? null,
    heroImageUrls,
    logoUrl,
  });

  if (!organization.isUmbrella) {
    return organization;
  }

  const { data: childData, error: childError } = await supabase
    .from("directory_entries")
    .select(summaryFields)
    .eq("status", "approved")
    .eq("umbrella_organization_id", organizationId)
    .order("umbrella_sort_order")
    .order("name");

  if (childError && !isMissingOrganizationColumns(childError)) {
    throw new Error("Unable to load organization.");
  }

  const childRows = (childData ?? []) as DatabaseRow[];
  organization.childSpaces = await signSummaryLogos(supabase, childRows, childRows.map(mapSummary));

  return organization;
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

  const table = await findEntryTable(supabase, id);

  if (!table) {
    return false;
  }

  const { data, error } = await supabase
    .from(table)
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
