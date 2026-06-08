import type { Route } from "./+types/organizations.$slug";
import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";

export async function loader({ params }: Route.LoaderArgs) {
  const organization = await getOrganizationBySlug(params.slug);
  if (!organization) throw new Response("Organization not found", { status: 404 });
  return { organization };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: loaderData ? `${loaderData.organization.name} - Kintra` : "Organization - Kintra" },
    { name: "description", content: loaderData?.organization.description ?? "Local organization on Kintra." },
  ];
}

export default function OrganizationRoute({ loaderData }: Route.ComponentProps) {
  return <OrganizationProfile organization={loaderData.organization} />;
}
