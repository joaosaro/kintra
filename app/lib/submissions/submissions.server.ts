import { validateLogoFile, validatePhotoFiles } from "./validation";

import type { OrderedPhotoUploadData } from "./files";
import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionPhoto,
  SubmissionRecord,
  SubmissionStatus,
} from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PublicPositionStatus } from "~/lib/organizations/types";

// Submissions are stored in the organizations table (merged schema).
const submissionFields = `
  id,
  submitter_id,
  owner_user_id,
  status,
  slug,
  acronym,
  name,
  description,
  description_pt,
  description_en,
  entrance_criteria,
  entrance_criteria_pt,
  entrance_criteria_en,
  primary_category,
  categories,
  city,
  address,
  neighborhood,
  location_visibility,
  latitude,
  longitude,
  organization_legal_form,
  organization_type,
  contact_email,
  website_url,
  submitter_relationship,
  source_url,
  supporting_note,
  public_position_status,
  public_position_text,
  public_position_text_pt,
  public_position_text_en,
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
  organization_type,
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

const photoFields = `
  id,
  organization_id,
  object_path,
  original_name,
  mime_type,
  byte_size,
  sort_order
`;

type DatabaseRow = Record<string, unknown>;

function isMissingEntranceCriteriaColumn(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    (error.message.includes("entrance_criteria") || error.message.includes("owner_user_id"))
  );
}

function withoutTranslatedColumns<T extends Record<string, unknown>>(payload: T) {
  const legacyPayload = { ...payload };

  for (const key of [
    "entrance_criteria",
    "description_pt",
    "description_en",
    "short_description_pt",
    "short_description_en",
    "entrance_criteria_pt",
    "entrance_criteria_en",
    "public_position_text_pt",
    "public_position_text_en",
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
    description: String(row.description_pt || row.description_en || row.description || ""),
    descriptionEn: String(row.description_en ?? ""),
    descriptionPt: String(row.description_pt ?? ""),
    entranceCriteria: row.entrance_criteria ? String(row.entrance_criteria) : null,
    entranceCriteriaEn: row.entrance_criteria_en ? String(row.entrance_criteria_en) : null,
    entranceCriteriaPt: row.entrance_criteria_pt ? String(row.entrance_criteria_pt) : null,
    id: String(row.id),
    latitude: row.latitude === null ? null : Number(row.latitude),
    locationVisibility: (row.location_visibility as SubmissionRecord["locationVisibility"]) ?? null,
    longitude: row.longitude === null ? null : Number(row.longitude),
    logo: mapLogo(row),
    name: String(row.name ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    organizationLegalForm:
      (row.organization_legal_form as SubmissionRecord["organizationLegalForm"]) ?? null,
    organizationType: (row.organization_type as SubmissionRecord["organizationType"]) ?? null,
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : null,
    slug: row.slug ? String(row.slug) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    status: row.status as SubmissionStatus,
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    submitterId: String(row.submitter_id),
    submitterRelationship: String(row.submitter_relationship ?? ""),
    supportingNote: row.supporting_note ? String(row.supporting_note) : null,
    publicPositionStatus:
      (row.public_position_status as PublicPositionStatus | null) ?? "none_disclosed",
    publicPositionText: row.public_position_text ? String(row.public_position_text) : null,
    publicPositionTextEn: row.public_position_text_en ? String(row.public_position_text_en) : null,
    publicPositionTextPt: row.public_position_text_pt ? String(row.public_position_text_pt) : null,
    updatedAt: String(row.updated_at),
    websiteUrl: String(row.website_url ?? ""),
  };
}

export async function getSubmissionLogo(
  supabase: SupabaseClient,
  logo: SubmissionLogo | null,
  withSignedUrl = false,
) {
  if (!logo || !withSignedUrl) {
    return logo;
  }

  const { data, error } = await supabase.storage
    .from("submission-photos")
    .createSignedUrl(logo.objectPath, 60 * 15);

  if (error || !data?.signedUrl) {
    throw new Error("Unable to load organization logo.");
  }

  return { ...logo, signedUrl: data.signedUrl };
}

function mapPhoto(row: DatabaseRow): SubmissionPhoto {
  return {
    byteSize: Number(row.byte_size),
    id: String(row.id),
    mimeType: String(row.mime_type),
    objectPath: String(row.object_path),
    originalName: String(row.original_name),
    sortOrder: Number(row.sort_order),
  };
}

function toDatabaseValues(
  values: SubmissionFormValues,
  { syncShortDescription = true }: { syncShortDescription?: boolean } = {},
) {
  const description = values.descriptionPt || values.descriptionEn;
  const entranceCriteria = values.entranceCriteriaPt || values.entranceCriteriaEn;

  const payload = {
    address: values.address,
    primary_category: values.category,
    categories: values.categories,
    city: values.city,
    contact_email: values.contactEmail,
    description,
    description_en: values.descriptionEn || null,
    description_pt: values.descriptionPt || null,
    entrance_criteria: entranceCriteria,
    entrance_criteria_en: values.entranceCriteriaEn,
    entrance_criteria_pt: values.entranceCriteriaPt,
    latitude: values.latitude,
    location_visibility: values.locationVisibility,
    longitude: values.longitude,
    name: values.name,
    neighborhood: values.neighborhood,
    organization_legal_form: values.organizationLegalForm,
    organization_type: values.organizationType,
    source_url: values.sourceUrl,
    submitter_relationship: values.submitterRelationship,
    supporting_note: values.supportingNote,
    website_url: values.websiteUrl,
  };

  return syncShortDescription
    ? {
        ...payload,
        short_description_en: values.descriptionEn || null,
        short_description_pt: values.descriptionPt || null,
      }
    : payload;
}

export async function listSubmissions(supabase: SupabaseClient, userId: string) {
  let data: DatabaseRow[] | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .select(submissionFields)
      .eq("submitter_id", userId)
      .order("updated_at", { ascending: false });
    data = (result.data ?? null) as DatabaseRow[] | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const fallback = await supabase
      .from("organizations")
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
      .from("organizations")
      .select(submissionFields)
      .eq("id", id)
      .eq("submitter_id", userId)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const fallback = await supabase
      .from("organizations")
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

export async function getSubmissionPhotos(
  supabase: SupabaseClient,
  organizationId: string,
  withSignedUrls = false,
) {
  const { data, error } = await supabase
    .from("organization_photos")
    .select(photoFields)
    .eq("organization_id", organizationId)
    .order("sort_order");

  if (error) {
    throw new Error("Unable to load submission photos.");
  }
  const photos = (data ?? []).map((row) => mapPhoto(row));

  if (!withSignedUrls || photos.length === 0) {
    return photos;
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from("submission-photos")
    .createSignedUrls(
      photos.map((photo) => photo.objectPath),
      60 * 15,
    );

  if (signedError) {
    throw new Error("Unable to load submission photos.");
  }

  return photos.map((photo, index) => ({
    ...photo,
    signedUrl: signed[index]?.signedUrl ?? undefined,
  }));
}

export async function createSubmission(
  supabase: SupabaseClient,
  userId: string,
  values: SubmissionFormValues,
) {
  const payload = {
    ...toDatabaseValues(values),
    status: "pending_review",
    submitted_at: new Date().toISOString(),
    submitter_id: userId,
  };
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .insert(payload)
      .select(submissionFields)
      .single();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const legacyPayload = withoutTranslatedColumns(payload);
    const fallback = await supabase
      .from("organizations")
      .insert(legacyPayload)
      .select(legacySubmissionFields)
      .single();
    data = (fallback.data ?? null) as DatabaseRow | null;
    error = fallback.error;
  }

  if (error || !data) {
    throw new Error("Unable to create submission.");
  }

  return mapSubmission(data);
}

export async function updateSubmission(
  supabase: SupabaseClient,
  userId: string,
  id: string,
  values: SubmissionFormValues,
) {
  const payload = toDatabaseValues(values);
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .update(payload)
      .eq("id", id)
      .eq("submitter_id", userId)
      .eq("status", "pending_review")
      .select(submissionFields)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const legacyPayload = withoutTranslatedColumns(payload);
    const fallback = await supabase
      .from("organizations")
      .update(legacyPayload)
      .eq("id", id)
      .eq("submitter_id", userId)
      .eq("status", "pending_review")
      .select(legacySubmissionFields)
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

  return mapSubmission(data);
}

export async function getCuratorSubmission(supabase: SupabaseClient, id: string) {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .select(submissionFields)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const fallback = await supabase
      .from("organizations")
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
  publicPositionStatus: PublicPositionStatus,
  publicPositionTextPt: string | null,
  publicPositionTextEn: string | null,
  { syncShortDescription = false }: { syncShortDescription?: boolean } = {},
) {
  const publicPositionText = publicPositionTextPt || publicPositionTextEn;
  const payload = {
    ...toDatabaseValues(values, { syncShortDescription }),
    slug: slug || null,
    acronym: acronym || null,
    public_position_status: publicPositionStatus,
    public_position_text: publicPositionText,
    public_position_text_pt: publicPositionTextPt,
    public_position_text_en: publicPositionTextEn,
  };
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .update(payload)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .select(submissionFields)
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const legacyPayload = withoutTranslatedColumns(payload);
    const fallback = await supabase
      .from("organizations")
      .update(legacyPayload)
      .eq("id", id)
      .in("status", ["pending_review", "approved"])
      .select(legacySubmissionFields)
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

  return mapSubmission(data);
}

export async function updateOwnedOrganization(
  supabase: SupabaseClient,
  id: string,
  values: SubmissionFormValues,
) {
  const payload = toDatabaseValues(values, { syncShortDescription: false });
  const { data, error } = await supabase
    .from("organizations")
    .update(payload)
    .eq("id", id)
    .eq("status", "approved")
    .select(submissionFields)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to save changes.");
  }

  return data ? mapSubmission(data as DatabaseRow) : null;
}

export async function getApprovedOrganizationBySlug(supabase: SupabaseClient, slug: string) {
  let data: DatabaseRow | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .select(submissionFields)
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    data = (result.data ?? null) as DatabaseRow | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const fallback = await supabase
      .from("organizations")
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

export async function listPendingSubmissions(supabase: SupabaseClient) {
  let data: DatabaseRow[] | null = null;
  let error: { message: string } | null = null;

  {
    const result = await supabase
      .from("organizations")
      .select(submissionFields)
      .eq("status", "pending_review")
      .order("submitted_at", { ascending: true });
    data = (result.data ?? null) as DatabaseRow[] | null;
    error = result.error;
  }

  if (error && isMissingEntranceCriteriaColumn(error)) {
    const fallback = await supabase
      .from("organizations")
      .select(legacySubmissionFields)
      .eq("status", "pending_review")
      .order("submitted_at", { ascending: true });
    data = (fallback.data ?? null) as DatabaseRow[] | null;
    error = fallback.error;
  }

  if (error) {
    throw new Error("Unable to load pending submissions.");
  }

  return (data ?? []).map(mapSubmission);
}

export async function approveSubmission(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.rpc("approve_organization", {
    org_id: id,
  });
  const row = Array.isArray(data) ? data[0] : data;

  if (error || !row) {
    throw new Error("Unable to approve submission.");
  }

  return mapSubmission(row);
}

export async function rejectSubmission(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.rpc("reject_organization", {
    org_id: id,
  });
  const row = Array.isArray(data) ? data[0] : data;

  if (error || !row) {
    throw new Error("Unable to reject submission.");
  }

  return mapSubmission(row);
}

export async function uploadSubmissionPhotos(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  files: File[],
  existingPhotos: SubmissionPhoto[],
) {
  const errors = validatePhotoFiles(files);

  if (existingPhotos.length + files.length > 2) {
    errors.unshift("A submission can have at most 2 photos.");
  }

  if (errors.length > 0) {
    return errors;
  }

  const usedSortOrders = new Set(existingPhotos.map((photo) => photo.sortOrder));
  const availableSortOrders = [0, 1].filter((sortOrder) => !usedSortOrders.has(sortOrder));

  for (const [index, file] of files.entries()) {
    const photoId = crypto.randomUUID();
    const extension =
      file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const objectPath = `${userId}/${organizationId}/${photoId}.${extension}`;
    const fileBytes = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("submission-photos")
      .upload(objectPath, fileBytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return [`Could not upload ${file.name}.`];
    }

    const { error: metadataError } = await supabase.from("organization_photos").insert({
      byte_size: file.size,
      id: photoId,
      mime_type: file.type,
      object_path: objectPath,
      organization_id: organizationId,
      original_name: file.name,
      sort_order: availableSortOrders[index],
      submitter_id: userId,
    });

    if (metadataError) {
      await supabase.storage.from("submission-photos").remove([objectPath]);

      return [`Could not save ${file.name}.`];
    }
  }

  return [];
}

function photoExtension(mimeType: string) {
  return mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
}

function photoMetadata(
  photo: SubmissionPhoto,
  userId: string,
  organizationId: string,
  sortOrder: number,
) {
  return {
    byte_size: photo.byteSize,
    id: photo.id,
    mime_type: photo.mimeType,
    object_path: photo.objectPath,
    organization_id: organizationId,
    original_name: photo.originalName,
    sort_order: sortOrder,
    submitter_id: userId,
  };
}

export async function reconcileSubmissionPhotos(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  upload: OrderedPhotoUploadData,
  existingPhotos: SubmissionPhoto[],
) {
  const existingById = new Map(existingPhotos.map((photo) => [photo.id, photo]));
  const orderedExistingIds = upload.order
    .filter(
      (entry): entry is Extract<typeof entry, { kind: "existing" }> => entry.kind === "existing",
    )
    .map((entry) => entry.id);
  const isNoop =
    upload.filesByToken.size === 0 &&
    orderedExistingIds.length === existingPhotos.length &&
    orderedExistingIds.every((id, index) => id === existingPhotos[index]?.id);

  if (isNoop) {
    return [];
  }

  const orderedFiles = upload.order
    .filter((entry) => entry.kind === "new")
    .map((entry) => upload.filesByToken.get(entry.token))
    .filter((file): file is File => Boolean(file));
  const errors = validatePhotoFiles(orderedFiles);

  if (upload.order.length > 2 || orderedFiles.length !== upload.filesByToken.size) {
    errors.unshift("A submission can have at most 2 photos.");
  }

  if (upload.order.some((entry) => entry.kind === "existing" && !existingById.has(entry.id))) {
    return ["The photo selection is no longer valid."];
  }

  if (errors.length > 0) {
    return errors;
  }

  const storage = supabase.storage.from("submission-photos");
  const newPhotos = new Map<string, SubmissionPhoto>();

  for (const entry of upload.order) {
    if (entry.kind !== "new") {
      continue;
    }
    const file = upload.filesByToken.get(entry.token);

    if (!file) {
      return ["The selected photo files do not match."];
    }
    const id = crypto.randomUUID();
    const objectPath = `${userId}/${organizationId}/${id}.${photoExtension(file.type)}`;
    const { error } = await storage.upload(objectPath, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      await storage.remove([...newPhotos.values()].map((photo) => photo.objectPath));

      return [`Could not upload ${file.name}.`];
    }
    newPhotos.set(entry.token, {
      byteSize: file.size,
      id,
      mimeType: file.type,
      objectPath,
      originalName: file.name,
      sortOrder: 0,
    });
  }

  const finalPhotos = upload.order.map((entry, sortOrder) => {
    const photo =
      entry.kind === "existing" ? existingById.get(entry.id) : newPhotos.get(entry.token);

    if (!photo) {
      throw new Error("Photo reconciliation invariant failed.");
    }

    return { photo, sortOrder };
  });
  const uploadedPaths = [...newPhotos.values()].map((photo) => photo.objectPath);
  const cleanupUploads = async () => {
    if (uploadedPaths.length > 0) {
      await storage.remove(uploadedPaths);
    }
  };

  if (existingPhotos.length > 0) {
    const { error } = await supabase
      .from("organization_photos")
      .delete()
      .eq("organization_id", organizationId);

    if (error) {
      await cleanupUploads();

      return ["Could not save photo order."];
    }
  }

  if (finalPhotos.length > 0) {
    const { error } = await supabase
      .from("organization_photos")
      .insert(
        finalPhotos.map(({ photo, sortOrder }) =>
          photoMetadata(photo, userId, organizationId, sortOrder),
        ),
      );

    if (error) {
      if (existingPhotos.length > 0) {
        await supabase
          .from("organization_photos")
          .insert(
            existingPhotos.map((photo) =>
              photoMetadata(photo, userId, organizationId, photo.sortOrder),
            ),
          );
      }
      await cleanupUploads();

      return ["Could not save photo order."];
    }
  }

  const retainedIds = new Set(
    upload.order.filter((entry) => entry.kind === "existing").map((entry) => entry.id),
  );
  const removedPaths = existingPhotos
    .filter((photo) => !retainedIds.has(photo.id))
    .map((photo) => photo.objectPath);

  if (removedPaths.length > 0) {
    const { error } = await storage.remove(removedPaths);

    if (error) {
      console.error("Unable to remove organization photos.", error);
    }
  }

  return [];
}

export async function uploadOrganizationLogo(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  file: File,
  currentLogo: SubmissionLogo | null,
) {
  const errors = validateLogoFile(file);

  if (errors.length > 0) {
    return errors;
  }

  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const objectPath = `${userId}/${organizationId}/logo/${crypto.randomUUID()}.${extension}`;
  const fileBytes = await file.arrayBuffer();
  const storage = supabase.storage.from("submission-photos");
  const { error: uploadError } = await storage.upload(objectPath, fileBytes, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) {
    return [`Could not upload ${file.name}.`];
  }

  const { error: metadataError } = await supabase.rpc("set_organization_logo", {
    _logo_byte_size: file.size,
    _logo_mime_type: file.type,
    _logo_object_path: objectPath,
    _logo_original_name: file.name,
    org_id: organizationId,
  });

  if (metadataError) {
    await storage.remove([objectPath]);

    return [`Could not save ${file.name}.`];
  }

  if (currentLogo) {
    const { error: cleanupError } = await storage.remove([currentLogo.objectPath]);

    if (cleanupError) {
      console.error("Unable to remove replaced organization logo.", cleanupError);
    }
  }

  return [];
}

export async function removeOrganizationLogo(
  supabase: SupabaseClient,
  organizationId: string,
  currentLogo: SubmissionLogo | null,
) {
  if (!currentLogo) {
    return;
  }

  const { error: metadataError } = await supabase.rpc("clear_organization_logo", {
    org_id: organizationId,
  });

  if (metadataError) {
    throw new Error("Unable to remove organization logo.");
  }

  const { error: storageError } = await supabase.storage
    .from("submission-photos")
    .remove([currentLogo.objectPath]);

  if (storageError) {
    console.error("Unable to delete removed organization logo.", storageError);
  }
}

export async function removeSubmissionPhotos(
  supabase: SupabaseClient,
  organizationId: string,
  photoIds: string[],
) {
  if (photoIds.length === 0) {
    return;
  }

  const { data, error } = await supabase
    .from("organization_photos")
    .select("id, object_path")
    .eq("organization_id", organizationId)
    .in("id", photoIds);

  if (error) {
    throw new Error("Unable to remove photos.");
  }

  const paths = (data ?? []).map((row) => String(row.object_path));

  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage.from("submission-photos").remove(paths);

    if (storageError) {
      throw new Error("Unable to remove photos.");
    }
  }

  const { error: deleteError } = await supabase
    .from("organization_photos")
    .delete()
    .eq("organization_id", organizationId)
    .in("id", photoIds);

  if (deleteError) {
    throw new Error("Unable to remove photos.");
  }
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

  const { error } = await supabase
    .from("organizations")
    .delete()
    .eq("id", id)
    .eq("submitter_id", userId)
    .eq("status", "pending_review");

  if (error) {
    throw new Error("Unable to delete submission.");
  }
}
