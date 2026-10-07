import sharp from "sharp";

import type { SupabaseClient } from "@supabase/supabase-js";

const logoBucket = "submission-photos";
const entryTables = ["spaces", "initiatives", "umbrella_organizations"] as const;

/** Card logos render at up to about 96 CSS px; 192 px covers 2× screens. */
const thumbnailSize = 192;

/**
 * Storage path of an approved entry's logo, or null when the entry is not
 * approved or has no logo. Uses the service role because logo paths are not
 * part of the public projection; the approval check keeps drafts private.
 */
export async function getApprovedLogoPath(admin: SupabaseClient, entryId: string) {
  const results = await Promise.all(
    entryTables.map((table) =>
      admin
        .from(table)
        .select("logo_object_path")
        .eq("id", entryId)
        .eq("status", "approved")
        .not("logo_object_path", "is", null)
        .maybeSingle(),
    ),
  );

  for (const { data, error } of results) {
    if (error) {
      throw new Error(`Unable to load logo: ${error.message}`);
    }

    if (data?.logo_object_path) {
      return String(data.logo_object_path);
    }
  }

  return null;
}

/** Downloads the stored logo and renders a small WebP thumbnail without metadata. */
export async function renderLogoThumbnail(admin: SupabaseClient, objectPath: string) {
  const { data, error } = await admin.storage.from(logoBucket).download(objectPath);

  if (error || !data) {
    throw new Error(`Unable to download logo: ${error?.message ?? "missing object"}`);
  }

  return sharp(Buffer.from(await data.arrayBuffer()), { failOn: "error" })
    .resize(thumbnailSize, thumbnailSize, { fit: "inside", withoutEnlargement: true })
    .webp({ effort: 4, quality: 82 })
    .toBuffer();
}
