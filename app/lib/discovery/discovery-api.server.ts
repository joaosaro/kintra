import { getDirectoryVersion } from "./discovery-index.server";
import { parseDirectoryVersion, withDirectoryVersion } from "./discovery-request";

import type { SupabaseClient } from "@supabase/supabase-js";

/** Versioned URLs never change content, so browsers and the CDN keep them. */
export const versionedCacheControl = "public, max-age=31536000, s-maxage=31536000, immutable";

/** Card logos are signed for 15 minutes, so cards stay in the CDN for 10. */
export const cardsCacheControl = "public, max-age=0, s-maxage=600";

const versionRedirectCacheControl = "public, max-age=0, s-maxage=5";

export function redirectToDirectoryVersion(url: URL, version: number) {
  return new Response(null, {
    status: 302,
    headers: {
      "Cache-Control": versionRedirectCacheControl,
      Location: withDirectoryVersion(url, version),
    },
  });
}

/**
 * Reads the current directory version and checks the request is pinned to it.
 * Returns a redirect to the current version otherwise, so stale or missing
 * versions never fill the cache with old data under a new key.
 */
export async function requireCurrentDirectoryVersion(request: Request, supabase: SupabaseClient) {
  const url = new URL(request.url);
  const version = await getDirectoryVersion(supabase);

  if (parseDirectoryVersion(url.searchParams) !== version) {
    return { redirect: redirectToDirectoryVersion(url, version), url, version };
  }

  return { redirect: null, url, version };
}

export function badRequest(message: string) {
  return Response.json(
    { error: message },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}
