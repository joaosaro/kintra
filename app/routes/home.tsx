import { data } from "react-router";

import { JoinTeamBanner } from "~/features/about/components/join-team-banner";
import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { useSavedSlugs } from "~/features/discovery/hooks/use-saved-slugs";
import { categoryKeySet, loadPublicCategories } from "~/lib/categories/categories.server";
import {
  getDiscoveryDocumentHeaders,
  getDiscoveryLoaderHeaders,
  shouldRevalidateDiscovery,
} from "~/lib/discovery/discovery-http";
import { loadDiscovery } from "~/lib/discovery/discovery.server";
import { defaultLocationFilter } from "~/lib/discovery/location-filtering";
import { mapUmbrellaParam } from "~/lib/discovery/map-focus";
import { parseDiscoveryPage } from "~/lib/discovery/pagination";
import { normalizeLocale, translate } from "~/lib/i18n";
import {
  organizationLegalForms,
  organizationTypes,
  publicPositionStatuses,
  religiousAffiliationStatuses,
  umbrellaStructureFilters,
} from "~/lib/organizations/types";
import { getSiteUrlFromMatches, seoMeta, siteName, siteSocialProfiles } from "~/lib/seo";

import type { Route } from "./+types/home";
import type { DiscoveryFilters } from "~/lib/discovery/types";
import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationType,
  UmbrellaStructureFilter,
} from "~/lib/organizations/types";

function parseCategory(
  value: string | null,
  categoryKeys: ReadonlySet<CategoryKey>,
): CategoryKey | "all" {
  // Unknown or deleted keys (old shared links) fall back to every category.
  return value && categoryKeys.has(value) ? value : "all";
}

function parseOrganizationLegalForm(value: string | null): DiscoveryOrganizationLegalFormFilter {
  if (!value || value === "all" || value === "not_specified") {
    return (value as DiscoveryOrganizationLegalFormFilter | null) ?? "all";
  }

  return organizationLegalForms.includes(value as never)
    ? (value as DiscoveryOrganizationLegalFormFilter)
    : "all";
}

function parsePublicPositionStatus(value: string | null): DiscoveryPublicPositionFilter {
  if (!value || value === "all" || value === "undisclosed") {
    return (value as DiscoveryPublicPositionFilter | null) ?? "all";
  }

  return publicPositionStatuses.includes(value as never)
    ? (value as DiscoveryPublicPositionFilter)
    : "all";
}

function parseReligiousAffiliationStatus(
  value: string | null,
): DiscoveryReligiousAffiliationFilter {
  if (!value || value === "all" || value === "undisclosed") {
    return (value as DiscoveryReligiousAffiliationFilter | null) ?? "all";
  }

  return religiousAffiliationStatuses.includes(value as never)
    ? (value as DiscoveryReligiousAffiliationFilter)
    : "all";
}

function parseUmbrellaStructure(value: string | null): UmbrellaStructureFilter {
  if (!value) {
    return "all";
  }

  if (value === "umbrella_only") {
    return "part_of_umbrella";
  }

  return umbrellaStructureFilters.includes(value as never)
    ? (value as UmbrellaStructureFilter)
    : "all";
}

function parseOrganizationType(value: string | null): OrganizationType | "all" {
  if (!value || value === "all") {
    return "all";
  }

  return organizationTypes.includes(value as OrganizationType)
    ? (value as OrganizationType)
    : "all";
}

function parseLocationFilter(searchParams: URLSearchParams): LocationFilter {
  const region = searchParams.get("region");
  const city = searchParams.get("city");
  const neighborhood = searchParams.get("neighborhood");

  if (region) {
    return { type: "region", region };
  }

  if (city && neighborhood) {
    return { type: "neighborhood", city, neighborhood };
  }

  if (city) {
    return { type: "city", city };
  }

  return defaultLocationFilter;
}

function parseDiscoveryFilters(
  request: Request,
  categoryKeys: ReadonlySet<CategoryKey>,
): DiscoveryFilters {
  const searchParams = new URL(request.url).searchParams;

  return {
    query: searchParams.get("q")?.trim() ?? "",
    category: parseCategory(searchParams.get("category"), categoryKeys),
    organizationLegalForm: parseOrganizationLegalForm(searchParams.get("legalForm")),
    organizationType: parseOrganizationType(searchParams.get("type")),
    umbrellaStructure: parseUmbrellaStructure(searchParams.get("umbrellaStructure")),
    publicPositionStatus: parsePublicPositionStatus(searchParams.get("publicPosition")),
    religiousAffiliationStatus: parseReligiousAffiliationStatus(
      searchParams.get("religiousAffiliation"),
    ),
    locationFilter: parseLocationFilter(searchParams),
  };
}

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  const siteUrl = getSiteUrlFromMatches(matches);

  return seoMeta(
    { location, matches },
    {
      locale,
      title: translate(locale, "Kintrae - Local communities in Lisbon"),
      description: translate(
        locale,
        "Find associations, cooperatives, collectives, and community spaces near you in Lisbon, and get involved.",
      ),
      imageAlt: translate(locale, "Kintrae, a public map of community life"),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: siteName,
        url: `${siteUrl}/${locale}`,
        inLanguage: locale,
        publisher: {
          "@type": "Organization",
          name: siteName,
          url: siteUrl,
          sameAs: siteSocialProfiles,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/${locale}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    },
  );
}

export const headers = getDiscoveryDocumentHeaders;

export const shouldRevalidate = shouldRevalidateDiscovery;

// Signed-in state comes from the root loader and saved slugs from a private
// route, so this loader holds no personal data and anonymous HTML is cacheable.
export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const categoryKeys = categoryKeySet(await loadPublicCategories().catch(() => []));
  const filters = parseDiscoveryFilters(request, categoryKeys);
  const { searchParams } = new URL(request.url);
  const page = parseDiscoveryPage(searchParams.get("page"));
  const discovery = await loadDiscovery(request, filters, page, {
    mapUmbrellaSlug: searchParams.get(mapUmbrellaParam),
  });

  return data({ locale, discovery }, { headers: getDiscoveryLoaderHeaders(request) });
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { isAuthenticated, savedSlugs } = useSavedSlugs();

  // The band sits outside the shell's <main>, which is clipped to the viewport,
  // so it shows between the list + map and the footer.
  return (
    <>
      <DiscoveryShell
        discovery={loaderData.discovery}
        enableFirstRunGuide
        enableLandingHero
        isAuthenticated={isAuthenticated}
        savedSlugs={savedSlugs}
      />
      <JoinTeamBanner variant="band" />
    </>
  );
}
