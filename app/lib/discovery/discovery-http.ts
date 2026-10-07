/**
 * Caching rules for the discovery documents (home and organizations).
 *
 * Anonymous discovery HTML holds no personal data (saved state is fetched
 * separately), so the CDN may share it briefly. Any request carrying a
 * Supabase auth cookie stays private, and `Vary: Cookie` keeps signed-in
 * requests from ever receiving a shared copy.
 */
export const anonymousDiscoveryCacheControl =
  "public, max-age=0, s-maxage=60, stale-while-revalidate=600";

const privateCacheControl = "private, no-store, max-age=0";

const supabaseAuthCookiePattern = /(?:^|;\s*)sb-[^=;]*=/;

export function hasSupabaseAuthCookie(request: Request) {
  return supabaseAuthCookiePattern.test(request.headers.get("Cookie") ?? "");
}

export function getDiscoveryLoaderHeaders(request: Request) {
  return {
    "Cache-Control": hasSupabaseAuthCookie(request)
      ? privateCacheControl
      : anonymousDiscoveryCacheControl,
  };
}

/**
 * Route `headers` for discovery documents: keeps the root's security headers
 * and only relaxes caching when the loader marked the request anonymous and
 * nothing in the response sets a cookie.
 */
export function getDiscoveryDocumentHeaders({
  loaderHeaders,
  parentHeaders,
}: {
  loaderHeaders: Headers;
  parentHeaders: Headers;
}) {
  const headers = new Headers(parentHeaders);
  const isAnonymous = loaderHeaders.get("Cache-Control") === anonymousDiscoveryCacheControl;

  if (isAnonymous && !headers.has("Set-Cookie") && !loaderHeaders.has("Set-Cookie")) {
    headers.set("Cache-Control", anonymousDiscoveryCacheControl);
    headers.set("Vary", "Cookie");
  }

  return headers;
}

const organizationActionPattern = /\/organizations\/[^/]+$/;

/**
 * Saving or unsaving posts to an organization route; it doesn't change the
 * directory, so skip re-running the discovery loader (saved state refreshes
 * through the root revalidation instead).
 */
export function shouldRevalidateDiscovery({
  defaultShouldRevalidate,
  formAction,
}: {
  defaultShouldRevalidate: boolean;
  formAction?: string;
}) {
  if (formAction && organizationActionPattern.test(new URL(formAction, "http://x").pathname)) {
    return false;
  }

  return defaultShouldRevalidate;
}
