import {
  activitiesFromText,
  activitiesTextFromActivities,
} from "~/lib/organizations/activities-text";
import {
  howToJoinFromSupportOptions,
  supportOptionsFromHowToJoin,
} from "~/lib/organizations/how-to-join";
import { resolveLocationArea } from "~/lib/organizations/location-area-shapes.server";
import { normalizeLocationVisibility } from "~/lib/organizations/location-privacy";
import { slugify } from "~/lib/utils/slugify";

import { getSubmissionPhotos } from "./media.server";

import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionRecord,
  SubmissionStatus,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PublicPositionStatus, ReligiousAffiliationStatus } from "~/lib/organizations/types";

// Submissions are stored on the concrete spaces/initiatives tables and read
// through directory_entries when the workflow does not care about the kind.
const submissionFields = `
  id,
  submitter_id,
  owner_user_id,
  status,
  slug,
  acronym,
  name,
  description,
  entrance_criteria,
  support_options,
  activities,
  primary_category,
  categories,
  city,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  organization_legal_form,
  entry_type,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  created_at,
  updated_at,
  submitted_at
`;

const concreteSubmissionFields = `
  id,
  submitter_id,
  owner_user_id,
  status,
  slug,
  acronym,
  name,
  description,
  entrance_criteria,
  support_options,
  activities,
  primary_category,
  categories,
  city,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  organization_legal_form,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  created_at,
  updated_at,
  submitted_at
`;

const legacySubmissionFields = `
  id,
  submitter_id,
  status,
  slug,
  acronym,
  name,
  description,
  primary_category,
  categories,
  city,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  organization_legal_form,
  entry_type,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note,
  public_position_status,
  public_position_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  created_at,
  updated_at,
  submitted_at
`;

type DatabaseRow = Record<string, unknown>;

type SubmissionDatabaseError = {
  code?: string;
  message: string;
};

function isMissingSubmissionColumn(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    (error.message.includes("entrance_criteria") ||
      error.message.includes("owner_user_id") ||
      error.message.includes("religious_affiliation_status") ||
      error.message.includes("religious_affiliation_text"))
  );
}

function isDuplicateSlug(error: SubmissionDatabaseError | null) {
  return (
    error?.code === "23505" &&
    (error.message.includes("spaces_slug_key") ||
      error.message.includes("initiatives_slug_key") ||
      error.message.includes("slug"))
  );
}

function placeholderSlug(name: string, attempt: number) {
  const base = slugify(name) || "organization";

  return attempt === 0 ? base : `${base}-${crypto.randomUUID()}`;
}

function withoutNewerColumns<T extends Record<string, unknown>>(payload: T) {
  const legacyPayload = { ...payload };

  for (const key of [
    "entrance_criteria",
    "religious_affiliation_status",
    "religious_affiliation_text",
  ]) {
    delete legacyPayload[key];
  }

  return legacyPayload;
}

function mapLogo(row: DatabaseRow): SubmissionLogo | null {
  if (
    !row.logo_object_path ||
    !row.logo_original_name ||
    !row.logo_mime_type ||
    row.logo_byte_size == null
  ) {
    return null;
  }

  return {
    byteSize: Number(row.logo_byte_size),
    mimeType: String(row.logo_mime_type),
    objectPath: String(row.logo_object_path),
    originalName: String(row.logo_original_name),
  };
}

function organizationTypeFromRow(row: DatabaseRow): SubmissionRecord["organizationType"] {
  return row.entry_type === "space" || row.entry_type === "initiative"
    ? row.entry_type
    : "initiative";
}

function tableForOrganizationType(type: SubmissionRecord["organizationType"]) {
  return type === "space" ? "spaces" : "initiatives";
}

function submissionTypeForWrite(
  values: SubmissionFormValues,
): SubmissionRecord["organizationType"] {
  return values.organizationType === "space" ? "space" : "initiative";
}

async function getEntryTableById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, entry_type")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return tableForOrganizationType(organizationTypeFromRow(data as DatabaseRow));
}

function mapSubmission(row: DatabaseRow): SubmissionRecord {
  return {
    acronym: row.acronym ? String(row.acronym) : null,
    address: String(row.address ?? ""),
    category: (row.primary_category as SubmissionRecord["category"]) ?? null,
    categories: Array.isArray(row.categories)
      ? (row.categories as SubmissionRecord["categories"])
      : [],
    city: String(row.city ?? "Lisbon"),
    contactEmail: String(row.contact_email ?? ""),
    createdAt: String(row.created_at),
    description: String(row.description ?? ""),
    entranceCriteria: row.entrance_criteria ? String(row.entrance_criteria) : null,
    howToJoin: howToJoinFromSupportOptions(row.support_options),
    id: String(row.id),
    activities: activitiesTextFromActivities(row.activities),
    latitude: row.latitude === null ? null : Number(row.latitude),
    locationVisibility: normalizeLocationVisibility(row.location_visibility),
    longitude: row.longitude === null ? null : Number(row.longitude),
    logo: mapLogo(row),
    name: String(row.name ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    organizationLegalForm:
      (row.organization_legal_form as SubmissionRecord["organizationLegalForm"]) ?? null,
    organizationType: organizationTypeFromRow(row),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : null,
    slug: row.slug ? String(row.slug) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    status: row.status as SubmissionStatus,
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    submitterId: row.submitter_id ? String(row.submitter_id) : null,
    submitterRelationship: String(row.submitter_relationship ?? ""),
    supportingNote: row.supporting_note ? String(row.supporting_note) : null,
    publicPositionStatus: (row.public_position_status as PublicPositionStatus | null) ?? null,
    publicPositionText: row.public_position_text ? String(row.public_position_text) : null,
    religiousAffiliationStatus:
      (row.religious_affiliation_status as ReligiousAffiliationStatus | null) ?? null,
    religiousAffiliationText: row.religious_affiliation_text
      ? String(row.religious_affiliation_text)
      : null,
    updatedAt: String(row.updated_at),
    websiteUrl: String(row.website_url ?? ""),
  };
}

function submissionPayload(values: SubmissionFormValues, id?: string) {
  return {
    ...toDatabaseValues(values),
    ...(id ? { id } : {}),
    status: "pending_review",
    submitted_at: new Date().toISOString(),
  };
}

function toProfileDatabaseValues(values: SubmissionFormValues) {
  const payload = {
    ...(values.howToJoin ? { support_options: supportOptionsFromHowToJoin(values.howToJoin) } : {}),
    ...(values.activities === undefined
      ? {}
      : { activities: activitiesFromText(values.activities) }),
    address: values.address,
    primary_category: values.category,
    categories: values.categories,
    city: values.city,
    contact_email: values.contactEmail,
    description: values.description,
    entrance_criteria: values.entranceCriteria,
    latitude: values.latitude,
    location_area: resolveLocationArea(values),
    location_visibility: values.locationVisibility,
    longitude: values.longitude,
    name: values.name,
    neighborhood: values.neighborhood,
    organization_legal_form: values.organizationLegalForm,
    website_url: values.websiteUrl,
  };

  return payload;
}

function toOrganizationDatabaseValues(values: SubmissionFormValues) {
  return toProfileDatabaseValues(values);
}

function toDatabaseValues(values: SubmissionFormValues) {
  return {
    ...toOrganizationDatabaseValues(values),
    source_url: values.sourceUrl,
    submitter_relationship: values.submitterRelationship,
    supporting_note: values.supportingNote,
  };
}

export async function listSubmissions(supabase: SupabaseClient, userId: string) {
  let data: DatabaseRow[] | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("directory_entries")
      .select(submissionFields)
      .eq("submitter_id", userId)
      .order("updated_at", { ascending: false });
    data = (result.data ?? null) as DatabaseRow[] | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const fallback = await supabase
      .from("directory_entries")
      .select(legacySubmissionFields)
      .eq("submitter_id", userId)
      .order("updated_at", { ascending: false });
    data = (fallback.data ?? null) as DatabaseRow[] | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to load submissions.");
  }

  return (data ?? []).map((row) => mapSubmission(row));
}

export async function getSubmission(supabase: SupabaseClient, userId: string, id: string) {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("directory_entries")
      .select(submissionFields)
      .eq("id", id)
      .eq("submitter_id", userId)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const fallback = await supabase
      .from("directory_entries")
      .select(legacySubmissionFields)
      .eq("id", id)
      .eq("submitter_id", userId)
      .maybeSingle();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to load submission.");
  }

  return data ? mapSubmission(data) : null;
}

export async function createSubmission(
  supabase: SupabaseClient,
  userId: string,
  values: SubmissionFormValues,
) {
  const basePayload = {
    ...submissionPayload(values),
    submitter_id: userId,
  };
  const table = tableForOrganizationType(submissionTypeForWrite(values));
  const maxSlugAttempts = 3;

  for (let attempt = 0; attempt < maxSlugAttempts; attempt += 1) {
    const payload = {
      ...basePayload,
      slug: placeholderSlug(values.name, attempt),
    };
    const result = await supabase
      .from(table)
      .insert(payload)
      .select(concreteSubmissionFields)
      .single();
    let data = (result.data ?? null) as DatabaseRow | null;
    let error = result.error as SubmissionDatabaseError | null;

    if (error && isMissingSubmissionColumn(error)) {
      const fallback = await supabase
        .from(table)
        .insert(withoutNewerColumns(payload))
        .select(legacySubmissionFields.replace("entry_type,", ""))
        .single();
      data = (fallback.data ?? null) as DatabaseRow | null;
      error = fallback.error as SubmissionDatabaseError | null;
    }

    if (!error && data) {
      return mapSubmission({ ...data, entry_type: submissionTypeForWrite(values) });
    }

    if (!isDuplicateSlug(error)) {
      break;
    }
  }

  throw new Error("Unable to create submission.");
}

export async function createAnonymousSubmission(
  supabase: SupabaseClient,
  values: SubmissionFormValues,
) {
  const id = crypto.randomUUID();
  const basePayload = {
    ...submissionPayload(values, id),
    submitter_id: null,
  };
  const table = tableForOrganizationType(submissionTypeForWrite(values));
  const maxSlugAttempts = 3;

  for (let attempt = 0; attempt < maxSlugAttempts; attempt += 1) {
    const payload = {
      ...basePayload,
      slug: placeholderSlug(values.name, attempt),
    };
    const { error } = await supabase.from(table).insert(payload);

    if (!error) {
      return {
        city: values.city,
        contactEmail: values.contactEmail,
        id,
        name: values.name,
        organizationType: submissionTypeForWrite(values),
        websiteUrl: values.websiteUrl,
      };
    }

    if (!isDuplicateSlug(error as SubmissionDatabaseError)) {
      break;
    }
  }

  throw new Error("Unable to create anonymous submission.");
}

export async function updateSubmission(
  supabase: SupabaseClient,
  userId: string,
  id: string,
  values: SubmissionFormValues,
) {
  const payload = toDatabaseValues(values);
  const current = await getSubmission(supabase, userId, id);

  if (!current) {
    return null;
  }

  const currentTable = tableForOrganizationType(current.organizationType);
  const targetTable = tableForOrganizationType(submissionTypeForWrite(values));

  if (currentTable !== targetTable) {
    const insertPayload = {
      ...payload,
      id,
      slug: current.slug,
      status: current.status,
      submitted_at: current.submittedAt,
      submitter_id: userId,
    };
    const insertResult = await supabase
      .from(targetTable)
      .insert(insertPayload)
      .select(concreteSubmissionFields)
      .single();

    if (insertResult.error) {
      throw new Error("Unable to update submission.");
    }

    const deleteResult = await supabase
      .from(currentTable)
      .delete()
      .eq("id", id)
      .eq("submitter_id", userId)
      .eq("status", "pending_review");

    if (deleteResult.error) {
      throw new Error("Unable to update submission.");
    }

    return mapSubmission({
      ...(insertResult.data as DatabaseRow),
      entry_type: submissionTypeForWrite(values),
    });
  }

  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from(currentTable)
      .update(payload)
      .eq("id", id)
      .eq("submitter_id", userId)
      .eq("status", "pending_review")
      .select(concreteSubmissionFields)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const legacyPayload = withoutNewerColumns(payload);
    const fallback = await supabase
      .from(currentTable)
      .update(legacyPayload)
      .eq("id", id)
      .eq("submitter_id", userId)
      .eq("status", "pending_review")
      .select(legacySubmissionFields.replace("entry_type,", ""))
      .maybeSingle();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to update submission.");
  }

  if (!data) {
    return null;
  }

  return mapSubmission({ ...data, entry_type: current.organizationType });
}

export async function getCuratorSubmission(supabase: SupabaseClient, id: string) {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("directory_entries")
      .select(submissionFields)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const fallback = await supabase
      .from("directory_entries")
      .select(legacySubmissionFields)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .maybeSingle();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to load submission.");
  }

  return data ? mapSubmission(data) : null;
}

export async function updateCuratorOrganization(
  supabase: SupabaseClient,
  id: string,
  values: SubmissionFormValues,
  slug: string | null,
  acronym: string | null,
  publicPositionStatus: PublicPositionStatus | null,
  publicPositionText: string | null,
  religiousAffiliationStatus: ReligiousAffiliationStatus | null,
  religiousAffiliationText: string | null,
  { includeSubmissionFields = true }: { includeSubmissionFields?: boolean } = {},
) {
  const payload = {
    ...(includeSubmissionFields ? toDatabaseValues(values) : toProfileDatabaseValues(values)),
    slug: slug || null,
    acronym: acronym || null,
    public_position_status: publicPositionStatus,
    public_position_text: publicPositionText,
    religious_affiliation_status: religiousAffiliationStatus,
    religious_affiliation_text: religiousAffiliationText,
  };
  const table = await getEntryTableById(supabase, id);

  if (!table) {
    return null;
  }

  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from(table)
      .update(payload)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .select(concreteSubmissionFields)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const legacyPayload = withoutNewerColumns(payload);
    const fallback = await supabase
      .from(table)
      .update(legacyPayload)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .select(legacySubmissionFields.replace("entry_type,", ""))
      .maybeSingle();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error(`Unable to save organization changes: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return mapSubmission({ ...data, entry_type: values.organizationType ?? "initiative" });
}

export async function updateOwnedOrganization(
  supabase: SupabaseClient,
  id: string,
  values: SubmissionFormValues,
  disclosures: {
    publicPositionStatus: PublicPositionStatus | null;
    publicPositionText: string | null;
    religiousAffiliationStatus: ReligiousAffiliationStatus | null;
    religiousAffiliationText: string | null;
  },
) {
  const payload = {
    ...toProfileDatabaseValues(values),
    public_position_status: disclosures.publicPositionStatus,
    public_position_text: disclosures.publicPositionText,
    religious_affiliation_status: disclosures.religiousAffiliationStatus,
    religious_affiliation_text: disclosures.religiousAffiliationText,
  };
  const table = await getEntryTableById(supabase, id);

  if (!table) {
    return null;
  }

  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq("id", id)
    .eq("status", "approved")
    .select(concreteSubmissionFields)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to save changes.");
  }

  return data
    ? mapSubmission({
        ...(data as DatabaseRow),
        entry_type: values.organizationType ?? "initiative",
      })
    : null;
}

export async function getApprovedOrganizationBySlug(supabase: SupabaseClient, slug: string) {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("directory_entries")
      .select(submissionFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingSubmissionColumn(error)) {
    const fallback = await supabase
      .from("directory_entries")
      .select(legacySubmissionFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to load organization.");
  }

  return data ? mapSubmission(data) : null;
}

export async function deleteSubmission(supabase: SupabaseClient, userId: string, id: string) {
  const submission = await getSubmission(supabase, userId, id);
  const photos = await getSubmissionPhotos(supabase, id);
  const paths = photos.map((photo) => photo.objectPath);

  if (submission?.logo) {
    paths.push(submission.logo.objectPath);
  }

  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from("submission-photos").remove(paths);

    if (storageError) {
      throw new Error("Unable to delete submission photos.");
    }
  }

  const table = await getEntryTableById(supabase, id);

  if (!table) {
    return;
  }

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("submitter_id", userId)
    .eq("status", "pending_review");

  if (error) {
    throw new Error("Unable to delete submission.");
  }
}
