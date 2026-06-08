import type { Route } from "./+types/home";
import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { listOrganizations } from "~/lib/organizations/organizations";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Kintra - Local communities and initiatives" },
    {
      name: "description",
      content:
        "Explore associations, cooperatives, collectives, and community spaces in Lisbon.",
    },
  ];
}

export async function loader() {
  return { organizations: await listOrganizations() };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <DiscoveryShell organizations={loaderData.organizations} />;
}
