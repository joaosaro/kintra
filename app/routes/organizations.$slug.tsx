import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { isCurator } from "~/lib/auth/require-curator.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import type { Route } from "./+types/organizations.$slug";

export async function loader({ params, request }: Route.LoaderArgs) {
  const { supabase } = createSupabaseServerClient(request);
  const [organization, curatorAccess] = await Promise.all([
    getOrganizationBySlug(supabase, params.slug),
    isCurator(supabase),
  ]);
  if (!organization) throw new Response("Organization not found", { status: 404 });
  return { locale: normalizeLocale(params.language) ?? "pt", organization, isCurator: curatorAccess };
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  return [
    { title: loaderData ? `${loaderData.organization.name} - Kintra` : translate(locale, "Organization - Kintra") },
    { name: "description", content: loaderData?.organization.description ?? translate(locale, "Local organization on Kintra.") },
  ];
}

export default function OrganizationRoute({
  loaderData,
}: Route.ComponentProps) {
  return (
    <OrganizationProfile
      organization={loaderData.organization}
      isCurator={loaderData.isCurator}
    />
  );
}
