import { getServerEnv } from "~/lib/server-env.server";

/**
 * Public origin for absolute URLs in share cards, canonical links, and the
 * sitemap. `SITE_URL` pins it in production; otherwise the request origin is used.
 */
export function getSiteUrl(request: Request) {
  const configured = getServerEnv("SITE_URL");

  return (configured ?? new URL(request.url).origin).replace(/\/+$/, "");
}
