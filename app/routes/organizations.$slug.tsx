import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import type { Route } from "./+types/organizations.$slug";

export async function loader({ request, params }: Route.LoaderArgs) {
  const { supabase } = createSupabaseServerClient(request);
  const organization = await getOrganizationBySlug(supabase, params.slug);
  if (!organization)
    throw new Response("Organization not found", { status: 404 });
  return { organization };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData
        ? `${loaderData.organization.name} - Kintra`
        : "Organization - Kintra",
    },
    {
      name: "description",
      content:
        loaderData?.organization.description ?? "Local organization on Kintra.",
    },
  ];
}

export default function OrganizationRoute({
  loaderData,
}: Route.ComponentProps) {
  return <OrganizationProfile organization={loaderData.organization} />;
}
