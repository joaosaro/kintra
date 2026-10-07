import { data } from "react-router";

import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { loadDiscovery } from "~/lib/discovery/discovery.server";
import { defaultLocationFilter } from "~/lib/discovery/location-filtering";
import { parseDiscoveryPage } from "~/lib/discovery/pagination";
import { normalizeLocale, translate } from "~/lib/i18n";
import { listSavedOrganizationSlugs } from "~/lib/saved/saved.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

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

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Organizations - Kintrae") },
    {
      name: "description",
      content: translate(
        locale,
        "Explore associations, cooperatives, collectives, and community spaces in Lisbon.",
      ),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const page = parseDiscoveryPage(new URL(request.url).searchParams.get("page"));
  const [
    {
      data: { user },
    },
    discovery,
  ] = await Promise.all([
    supabase.auth.getUser(),
    loadDiscovery(request, defaultDiscoveryFilters, page),
  ]);
  const savedSlugs = user ? await listSavedOrganizationSlugs(supabase, user.id) : [];

  return data(
    {
      locale,
      discovery,
      isAuthenticated: !!user,
      savedSlugs,
    },
    { headers },
  );
}

export default function Organizations({ loaderData }: Route.ComponentProps) {
  return (
    <DiscoveryShell
      discovery={loaderData.discovery}
      isAuthenticated={loaderData.isAuthenticated}
      savedSlugs={loaderData.savedSlugs}
    />
  );
}
