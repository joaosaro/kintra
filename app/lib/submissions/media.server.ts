import { processImageUpload } from "./image-processing.server";
import { validateLogoFile, validatePhotoFiles } from "./validation";

import type { OrderedPhotoUploadData } from "./files";
import type { SubmissionLogo, SubmissionPhoto } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

const photoFields = `
  id,
  object_path,
  original_name,
  mime_type,
  byte_size,
  sort_order
`;

type DatabaseRow = Record<string, unknown>;
type EntryType = "space" | "initiative";
type PhotoTarget = {
  column: "space_id" | "initiative_id";
  table: "spaces_photos" | "initiatives_photos";
};

function getPhotoTargetForType(entryType: EntryType): PhotoTarget {
  return entryType === "space"
    ? { column: "space_id", table: "spaces_photos" }
    : { column: "initiative_id", table: "initiatives_photos" };
}

async function getPhotoTarget(
  supabase: SupabaseClient,
  organizationId: string,
): Promise<PhotoTarget> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("entry_type")
    .eq("id", organizationId)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load submission.");
  }

  const entryType = data?.entry_type;

  if (entryType !== "space" && entryType !== "initiative") {
    throw new Error("Submission not found.");
  }

  return getPhotoTargetForType(entryType);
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

export async function getSubmissionPhotos(
  supabase: SupabaseClient,
  organizationId: string,
  withSignedUrls = false,
) {
  const target = await getPhotoTarget(supabase, organizationId);
  const { data, error } = await supabase
    .from(target.table)
    .select(photoFields)
    .eq(target.column, organizationId)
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

export async function listSubmissionPhotosByOrganization(
  supabase: SupabaseClient,
  organizationIds: string[],
  withSignedUrls = false,
): Promise<Record<string, SubmissionPhoto[]>> {
  if (organizationIds.length === 0) {
    return {};
  }

  const [spacesResult, initiativesResult] = await Promise.all([
    supabase
      .from("spaces_photos")
      .select(`space_id, ${photoFields}`)
      .in("space_id", organizationIds)
      .order("sort_order"),
    supabase
      .from("initiatives_photos")
      .select(`initiative_id, ${photoFields}`)
      .in("initiative_id", organizationIds)
      .order("sort_order"),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    throw new Error("Unable to load submission photos.");
  }

  const rows = [
    ...((spacesResult.data ?? []) as Array<DatabaseRow & { space_id: string }>).map((row) => ({
      ...row,
      organization_id: row.space_id,
    })),
    ...((initiativesResult.data ?? []) as Array<DatabaseRow & { initiative_id: string }>).map(
      (row) => ({
        ...row,
        organization_id: row.initiative_id,
      }),
    ),
  ] as Array<DatabaseRow & { organization_id: string }>;
  let signedUrls: Array<string | undefined> = [];

  if (withSignedUrls && rows.length > 0) {
    const { data: signed, error: signedError } = await supabase.storage
      .from("submission-photos")
      .createSignedUrls(
        rows.map((row) => String(row.object_path)),
        60 * 15,
      );

    if (signedError) {
      throw new Error("Unable to load submission photos.");
    }

    signedUrls = signed.map((entry) => entry?.signedUrl ?? undefined);
  }

  return rows.reduce<Record<string, SubmissionPhoto[]>>((accumulator, row, index) => {
    const organizationId = String(row.organization_id);
    const photo = mapPhoto(row);

    if (withSignedUrls) {
      photo.signedUrl = signedUrls[index];
    }

    const existing = accumulator[organizationId];

    if (existing) {
      existing.push(photo);
    } else {
      accumulator[organizationId] = [photo];
    }

    return accumulator;
  }, {});
}

export async function uploadSubmissionPhotos(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  files: File[],
  existingPhotos: SubmissionPhoto[],
) {
  const target = await getPhotoTarget(supabase, organizationId);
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
    let processed;

    try {
      processed = await processImageUpload(file);
    } catch (error) {
      return [error instanceof Error ? error.message : `Could not read ${file.name}.`];
    }
    const objectPath = `${userId}/${organizationId}/${photoId}.${processed.extension}`;
    const { error: uploadError } = await supabase.storage
      .from("submission-photos")
      .upload(objectPath, processed.bytes, {
        contentType: processed.mimeType,
        upsert: false,
      });

    if (uploadError) {
      return [`Could not upload ${file.name}.`];
    }

    const { error: metadataError } = await supabase.from(target.table).insert({
      byte_size: processed.bytes.byteLength,
      id: photoId,
      mime_type: processed.mimeType,
      object_path: objectPath,
      original_name: file.name,
      sort_order: availableSortOrders[index],
      submitter_id: userId,
      [target.column]: organizationId,
    });

    if (metadataError) {
      await supabase.storage.from("submission-photos").remove([objectPath]);

      return [`Could not save ${file.name}.`];
    }
  }

  return [];
}

function photoMetadata(
  photo: SubmissionPhoto,
  userId: string,
  organizationId: string,
  sortOrder: number,
  target: PhotoTarget,
) {
  return {
    byte_size: photo.byteSize,
    id: photo.id,
    mime_type: photo.mimeType,
    object_path: photo.objectPath,
    original_name: photo.originalName,
    sort_order: sortOrder,
    submitter_id: userId,
    [target.column]: organizationId,
  };
}

export async function reconcileSubmissionPhotos(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
  upload: OrderedPhotoUploadData,
  existingPhotos: SubmissionPhoto[],
) {
  const target = await getPhotoTarget(supabase, organizationId);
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
    let processed;

    try {
      processed = await processImageUpload(file);
    } catch (error) {
      await storage.remove([...newPhotos.values()].map((photo) => photo.objectPath));

      return [error instanceof Error ? error.message : `Could not read ${file.name}.`];
    }
    const objectPath = `${userId}/${organizationId}/${id}.${processed.extension}`;
    const { error } = await storage.upload(objectPath, processed.bytes, {
      contentType: processed.mimeType,
      upsert: false,
    });

    if (error) {
      await storage.remove([...newPhotos.values()].map((photo) => photo.objectPath));

      return [`Could not upload ${file.name}.`];
    }
    newPhotos.set(entry.token, {
      byteSize: processed.bytes.byteLength,
      id,
      mimeType: processed.mimeType,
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
    const { error } = await supabase.from(target.table).delete().eq(target.column, organizationId);

    if (error) {
      await cleanupUploads();

      return ["Could not save photo order."];
    }
  }

  if (finalPhotos.length > 0) {
    const { error } = await supabase
      .from(target.table)
      .insert(
        finalPhotos.map(({ photo, sortOrder }) =>
          photoMetadata(photo, userId, organizationId, sortOrder, target),
        ),
      );

    if (error) {
      if (existingPhotos.length > 0) {
        await supabase
          .from(target.table)
          .insert(
            existingPhotos.map((photo) =>
              photoMetadata(photo, userId, organizationId, photo.sortOrder, target),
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

  let processed;

  try {
    processed = await processImageUpload(file);
  } catch (error) {
    return [error instanceof Error ? error.message : `Could not read ${file.name}.`];
  }
  const objectPath = `${userId}/${organizationId}/logo/${crypto.randomUUID()}.${processed.extension}`;
  const storage = supabase.storage.from("submission-photos");
  const { error: uploadError } = await storage.upload(objectPath, processed.bytes, {
    contentType: processed.mimeType,
    upsert: false,
  });

  if (uploadError) {
    return [`Could not upload ${file.name}.`];
  }

  const { error: metadataError } = await supabase.rpc("set_organization_logo", {
    _logo_byte_size: processed.bytes.byteLength,
    _logo_mime_type: processed.mimeType,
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
  const target = await getPhotoTarget(supabase, organizationId);

  if (photoIds.length === 0) {
    return;
  }

  const { data, error } = await supabase
    .from(target.table)
    .select("id, object_path")
    .eq(target.column, organizationId)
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
    .from(target.table)
    .delete()
    .eq(target.column, organizationId)
    .in("id", photoIds);

  if (deleteError) {
    throw new Error("Unable to remove photos.");
  }
}

export async function recordMediaRightsAttestation(
  supabase: SupabaseClient,
  contributorId: string,
  entryId: string,
) {
  const { error } = await supabase.from("media_rights_attestations").insert({
    confirms_no_child_without_guardian_consent: true,
    confirms_portrait_consent: true,
    contributor_id: contributorId,
    entry_id: entryId,
    terms_version: "2026-09-16",
    warrants_rights: true,
  });

  if (error) {
    throw new Error("Unable to record the media rights confirmation.");
  }
}
