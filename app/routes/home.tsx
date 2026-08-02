import { data } from "react-router";

import { defaultLocationFilter } from "~/features/discovery/components/discovery-filtering";
import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { loadDiscovery } from "~/lib/discovery/discovery.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import { categories } from "~/lib/organizations/fixtures";
import { organizationLegalForms, organizationTypes } from "~/lib/organizations/types";
import { listSavedOrganizationSlugs } from "~/lib/saved/saved.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/home";
import type { DiscoveryFilters } from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationLegalForm,
  OrganizationType,
} from "~/lib/organizations/types";

function parseCategory(value: string | null): CategoryKey | "all" {
  if (!value || value === "all") {
    return "all";
  }

  return categories.some((category) => category.key === value) ? (value as CategoryKey) : "all";
}

function parseOrganizationLegalForm(value: string | null): OrganizationLegalForm | "all" {
  if (!value || value === "all") {
    return "all";
  }

  return organizationLegalForms.includes(value as OrganizationLegalForm)
    ? (value as OrganizationLegalForm)
    : "all";
}

function parseOrganizationType(value: string | null): OrganizationType | "all" {
  if (!value || value === "all") {
    return "space";
  }

  return organizationTypes.includes(value as OrganizationType) ? (value as OrganizationType) : "all";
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

function parseDiscoveryFilters(request: Request): DiscoveryFilters {
  const searchParams = new URL(request.url).searchParams;

  return {
    query: searchParams.get("q")?.trim() ?? "",
    category: parseCategory(searchParams.get("category")),
    organizationLegalForm: parseOrganizationLegalForm(searchParams.get("legalForm")),
    organizationType: parseOrganizationType(searchParams.get("type")),
    locationFilter: parseLocationFilter(searchParams),
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Kintrae - Local communities and initiatives") },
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
  const filters = parseDiscoveryFilters(request);
  const [
    {
      data: { user },
    },
    discovery,
  ] = await Promise.all([supabase.auth.getUser(), loadDiscovery(supabase, filters)]);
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

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <DiscoveryShell
      discovery={loaderData.discovery}
      isAuthenticated={loaderData.isAuthenticated}
      savedSlugs={loaderData.savedSlugs}
    />
  );
}
