import type { Route } from "./+types/home";
import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { normalizeLocale, translate } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import { listOrganizations } from "~/lib/organizations/organizations";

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
  const { supabase } = createSupabaseServerClient(request);
  const [{ data: { user } }, organizations] = await Promise.all([
    supabase.auth.getUser(),
    listOrganizations(supabase),
  ]);
  return {
    locale: normalizeLocale(params.language) ?? "pt",
    organizations,
    isAuthenticated: !!user,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <DiscoveryShell
      organizations={loaderData.organizations}
      isAuthenticated={loaderData.isAuthenticated}
    />
  );
}
