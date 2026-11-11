import { localizePath, supportedLocales, type SupportedLocale } from "~/lib/i18n";

import type { MetaDescriptor } from "react-router";

// Search and share metadata for public pages: canonical and alternate-language
// URLs, Open Graph and Twitter cards, and JSON-LD. Absolute URLs are built from
// the root loader's `siteUrl`, so previews work on every deployment host.

export const siteName = "Kintrae";

export const instagramUrl = "https://www.instagram.com/kintrae.comunidades/";

/** Kintrae's own profiles, listed as `sameAs` in the site JSON-LD. */
export const siteSocialProfiles = [instagramUrl];

export const defaultShareImage = {
  path: "/og/default.png",
  width: 1200,
  height: 630,
};

/** Appended to the metadata of signed-in, form, and moderation pages. */
export const noindexMeta: MetaDescriptor = { name: "robots", content: "noindex, follow" };

const ogLocales: Record<SupportedLocale, string> = { en: "en_GB", pt: "pt_PT" };
const descriptionMaxLength = 160;

type MetaMatchLike = { id: string; loaderData?: unknown } | undefined;

export type SeoOptions = {
  locale: SupportedLocale;
  title: string;
  description?: string | null;
  /** Absolute or site-relative image; falls back to the brand share image. */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  /** Keeps utility and private pages out of search results. */
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
};

/** Reads the public origin the root loader exposes, without a trailing slash. */
export function getSiteUrlFromMatches(matches: readonly MetaMatchLike[]) {
  const rootData = matches.find((match) => match?.id === "root")?.loaderData as
    | { siteUrl?: unknown }
    | undefined;

  return typeof rootData?.siteUrl === "string" ? rootData.siteUrl.replace(/\/+$/, "") : "";
}

export function toAbsoluteUrl(siteUrl: string, pathOrUrl: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }

  return `${siteUrl}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/** Collapses whitespace and cuts on a word boundary so snippets stay readable. */
export function truncateDescription(text: string, maxLength = descriptionMaxLength) {
  const normalized = text.replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const cut = normalized.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut;

  return `${base.replace(/[\s,.;:–-]+$/, "")}…`;
}

/**
 * Filters and sort orders only reshuffle the same listing, so the canonical URL
 * keeps nothing but the page number.
 */
export function getCanonicalPath(pathname: string, search = "") {
  const page = Number(new URLSearchParams(search).get("page"));

  return Number.isInteger(page) && page > 1 ? `${pathname}?page=${page}` : pathname;
}

export function buildSeoMeta(
  { siteUrl, pathname, search }: { siteUrl: string; pathname: string; search?: string },
  options: SeoOptions,
): MetaDescriptor[] {
  const { locale, title, type = "website", noindex = false } = options;
  const description = options.description ? truncateDescription(options.description) : "";
  const canonicalPath = getCanonicalPath(pathname, search);
  const canonicalUrl = toAbsoluteUrl(siteUrl, canonicalPath);
  const image = toAbsoluteUrl(siteUrl, options.image || defaultShareImage.path);
  const imageAlt = options.imageAlt ?? title;
  const meta: MetaDescriptor[] = [{ title }];

  if (description) {
    meta.push({ name: "description", content: description });
  }

  if (noindex) {
    meta.push(noindexMeta);
  } else {
    const query = canonicalPath.slice(pathname.length);

    meta.push({ tagName: "link", rel: "canonical", href: canonicalUrl });

    for (const alternateLocale of supportedLocales) {
      meta.push({
        tagName: "link",
        rel: "alternate",
        hrefLang: alternateLocale,
        href: toAbsoluteUrl(siteUrl, `${localizePath(alternateLocale, pathname)}${query}`),
      });
    }

    meta.push({
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: toAbsoluteUrl(siteUrl, `${localizePath("pt", pathname)}${query}`),
    });
  }

  meta.push(
    { property: "og:site_name", content: siteName },
    { property: "og:type", content: type },
    { property: "og:title", content: title },
    { property: "og:url", content: canonicalUrl },
    { property: "og:image", content: image },
    { property: "og:image:alt", content: imageAlt },
    { property: "og:locale", content: ogLocales[locale] },
    ...supportedLocales
      .filter((alternateLocale) => alternateLocale !== locale)
      .map((alternateLocale) => ({
        property: "og:locale:alternate",
        content: ogLocales[alternateLocale],
      })),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },
  );

  if (!options.image) {
    meta.push(
      { property: "og:image:width", content: String(defaultShareImage.width) },
      { property: "og:image:height", content: String(defaultShareImage.height) },
    );
  }

  if (description) {
    meta.push(
      { property: "og:description", content: description },
      { name: "twitter:description", content: description },
    );
  }

  const jsonLd = options.jsonLd ? [options.jsonLd].flat() : [];

  for (const entry of jsonLd) {
    meta.push({ "script:ld+json": entry });
  }

  return meta;
}

/** `buildSeoMeta` fed straight from a route's `meta()` arguments. */
export function seoMeta(
  args: {
    location: { pathname: string; search: string };
    matches: readonly MetaMatchLike[];
  },
  options: SeoOptions,
) {
  return buildSeoMeta(
    {
      siteUrl: getSiteUrlFromMatches(args.matches),
      pathname: args.location.pathname,
      search: args.location.search,
    },
    options,
  );
}
