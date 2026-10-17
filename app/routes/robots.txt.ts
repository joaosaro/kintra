import { supportedLocales } from "~/lib/i18n";
import { getSiteUrl } from "~/lib/site-url.server";

// Signed-in and form pages; also marked noindex in their own metadata.
const privateLocalizedSections = ["admin", "profile", "review", "saved", "submissions", "login"];

const privatePaths = [
  "/api/",
  "/auth/",
  "/locale/",
  "/logout",
  ...supportedLocales.flatMap((locale) =>
    privateLocalizedSections.map((section) => `/${locale}/${section}`),
  ),
  "/*/edit$",
  "/*/claim$",
  "/*/ideas/new$",
];

export function loader({ request }: { request: Request }) {
  const body = [
    "User-agent: *",
    "Allow: /",
    ...privatePaths.map((path) => `Disallow: ${path}`),
    "",
    `Sitemap: ${getSiteUrl(request)}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
