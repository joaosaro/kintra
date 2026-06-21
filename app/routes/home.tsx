import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { normalizeLocale, translate } from "~/lib/i18n";
import { listOrganizations } from "~/lib/organizations/organizations";
import { listSavedOrganizationSlugs } from "~/lib/saved/saved.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/home";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Kintra - Local communities and initiatives") },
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
  const { supabase } = createSupabaseServerClient(request);
  const [
    {
      data: { user },
    },
    organizations,
  ] = await Promise.all([supabase.auth.getUser(), listOrganizations(supabase, {}, locale)]);
  const savedSlugs = user ? await listSavedOrganizationSlugs(supabase, user.id) : [];

  return {
    locale,
    organizations,
    isAuthenticated: !!user,
    savedSlugs,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <DiscoveryShell
      organizations={loaderData.organizations}
      isAuthenticated={loaderData.isAuthenticated}
      savedSlugs={loaderData.savedSlugs}
    />
  );
}
