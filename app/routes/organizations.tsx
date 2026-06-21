import { data, redirect } from "react-router";

import { MyOrganizationsPage } from "~/features/ownership/components/my-organizations-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import {
  listManagedOrganizations,
  listOwnOrganizationClaims,
  relinquishOrganizationOwnership,
} from "~/lib/ownership/ownership.server";

import type { Route } from "./+types/organizations";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/organizations"),
  );
  const [organizations, claims] = await Promise.all([
    listManagedOrganizations(supabase, user.id),
    listOwnOrganizationClaims(supabase, user.id),
  ]);

  return data({ claims, organizations }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireUser(request, localizePath(locale, "/organizations"));
  const formData = await request.formData();

  if (formData.get("intent") === "relinquish") {
    await relinquishOrganizationOwnership(supabase, String(formData.get("organizationId") ?? ""));
  }

  return redirect(localizePath(locale, "/organizations"), { headers });
}

export default function Organizations({ loaderData }: Route.ComponentProps) {
  return (
    <MyOrganizationsPage claims={loaderData.claims} organizations={loaderData.organizations} />
  );
}
