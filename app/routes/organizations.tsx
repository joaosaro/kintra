import { data } from "react-router";

import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { useSavedSlugs } from "~/features/discovery/hooks/use-saved-slugs";
import {
  getDiscoveryDocumentHeaders,
  getDiscoveryLoaderHeaders,
  shouldRevalidateDiscovery,
} from "~/lib/discovery/discovery-http";
import { loadDiscovery } from "~/lib/discovery/discovery.server";
import { defaultLocationFilter } from "~/lib/discovery/location-filtering";
import { parseDiscoveryPage } from "~/lib/discovery/pagination";
import { normalizeLocale, translate } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";

import type { Route } from "./+types/organizations";
import type { DiscoveryFilters } from "~/lib/discovery/types";

const defaultDiscoveryFilters: DiscoveryFilters = {
  query: "",
  category: "all",
  organizationLegalForm: "all",
  organizationType: "space",
  umbrellaStructure: "all",
  publicPositionStatus: "all",
  religiousAffiliationStatus: "all",
  locationFilter: defaultLocationFilter,
};

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return seoMeta(
    { location, matches },
    {
      locale,
      title: translate(
        locale,
        "Associations, collectives, and community spaces in Lisbon - Kintrae",
      ),
      description: translate(
        locale,
        "Explore associations, cooperatives, collectives, and community spaces in Lisbon.",
      ),
    },
  );
}

export const headers = getDiscoveryDocumentHeaders;

export const shouldRevalidate = shouldRevalidateDiscovery;

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const page = parseDiscoveryPage(new URL(request.url).searchParams.get("page"));
  const discovery = await loadDiscovery(request, defaultDiscoveryFilters, page);

  return data({ locale, discovery }, { headers: getDiscoveryLoaderHeaders(request) });
}

export default function Organizations({ loaderData }: Route.ComponentProps) {
  const { isAuthenticated, savedSlugs } = useSavedSlugs();

  return (
    <DiscoveryShell
      discovery={loaderData.discovery}
      isAuthenticated={isAuthenticated}
      savedSlugs={savedSlugs}
    />
  );
}
