import { getLogoKey, getPublicLogoUrl } from "~/lib/organizations/logo-url";
import { getApprovedLogoPath, renderLogoThumbnail } from "~/lib/organizations/public-logos.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Browsers keep a keyed logo for a year; the CDN rechecks daily so a logo
// whose entry is unpublished stops being served within a day.
const logoCacheControl = "public, max-age=31536000, s-maxage=86400, stale-while-revalidate=604800";
const shortCacheControl = "public, max-age=0, s-maxage=60";

/** Thumbnail of an approved entry's logo. Drafts and unapproved entries 404. */
export async function loader({ params, request }: { params: { id?: string }; request: Request }) {
  const entryId = params.id ?? "";

  if (!uuidPattern.test(entryId)) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": shortCacheControl },
    });
  }

  const admin = createSupabaseAdminClient();
  const objectPath = await getApprovedLogoPath(admin, entryId);

  if (!objectPath) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": shortCacheControl },
    });
  }

  // An outdated key (the logo was replaced) redirects to the current one.
  if (new URL(request.url).searchParams.get("k") !== getLogoKey(objectPath)) {
    return new Response(null, {
      status: 302,
      headers: {
        "Cache-Control": shortCacheControl,
        Location: getPublicLogoUrl(entryId, objectPath),
      },
    });
  }

  const thumbnail = await renderLogoThumbnail(admin, objectPath);

  return new Response(new Uint8Array(thumbnail), {
    headers: {
      "Cache-Control": logoCacheControl,
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
