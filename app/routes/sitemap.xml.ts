import { fetchAllPages } from "~/lib/discovery/fetch-all-pages";
import { localizePath, supportedLocales } from "~/lib/i18n";
import { getSiteUrl } from "~/lib/site-url.server";
import { createSupabasePublicClient } from "~/lib/supabase.server";

type SitemapEntry = { path: string; lastModified?: string };

const staticPaths = ["/", "/organizations", "/ideas", "/about", "/faq", "/legal"];

function escapeXml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toDate(value: unknown) {
  const date = typeof value === "string" ? new Date(value) : null;

  return date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : undefined;
}

// Each page is listed once per language, with every translation as an alternate.
function renderEntries(siteUrl: string, entries: SitemapEntry[]) {
  return entries.flatMap(({ path, lastModified }) => {
    const alternates = [
      ...supportedLocales.map(
        (locale) =>
          `    <xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(`${siteUrl}${localizePath(locale, path)}`)}"/>`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(`${siteUrl}${localizePath("pt", path)}`)}"/>`,
    ];

    return supportedLocales.map((locale) =>
      [
        "  <url>",
        `    <loc>${escapeXml(`${siteUrl}${localizePath(locale, path)}`)}</loc>`,
        ...(lastModified ? [`    <lastmod>${lastModified}</lastmod>`] : []),
        ...alternates,
        "  </url>",
      ].join("\n"),
    );
  });
}

async function loadPublicEntries() {
  const supabase = createSupabasePublicClient();
  const [organizations, ideas] = await Promise.all([
    fetchAllPages<{ slug: string; updated_at: string | null }>((from, to) =>
      supabase
        .from("public_directory_entries")
        .select("slug, updated_at")
        .eq("status", "approved")
        .order("slug")
        .range(from, to),
    ),
    fetchAllPages<{ slug: string; updated_at: string | null }>((from, to) =>
      supabase
        .from("community_ideas")
        .select("slug, updated_at")
        .in("status", ["open", "launched", "paused"])
        .order("slug")
        .range(from, to),
    ).catch(() => []),
  ]);

  return [
    ...organizations.map((row) => ({
      path: `/organizations/${row.slug}`,
      lastModified: toDate(row.updated_at),
    })),
    ...ideas.map((row) => ({ path: `/ideas/${row.slug}`, lastModified: toDate(row.updated_at) })),
  ];
}

export async function loader({ request }: { request: Request }) {
  const siteUrl = getSiteUrl(request);
  const entries = [...staticPaths.map((path) => ({ path })), ...(await loadPublicEntries())];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...renderEntries(siteUrl, entries),
    "</urlset>",
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
