import type { Route } from "./+types/home";
import { DiscoveryShell } from "~/features/discovery/components/discovery-shell";
import { createSupabaseServerClient } from "~/lib/supabase.server";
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

export async function loader({ request }: Route.LoaderArgs) {
  const { supabase } = createSupabaseServerClient(request);
  const [{ data: { user } }, organizations] = await Promise.all([
    supabase.auth.getUser(),
    listOrganizations(supabase),
  ]);
  return { organizations, isAuthenticated: !!user };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <DiscoveryShell
      organizations={loaderData.organizations}
      isAuthenticated={loaderData.isAuthenticated}
    />
  );
}
