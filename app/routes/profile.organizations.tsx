import { data, redirect } from "react-router";

import { MyOrganizationsPage } from "~/features/ownership/components/my-organizations-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import {
  listManagedOrganizations,
  listOwnOrganizationClaims,
  relinquishOrganizationOwnership,
} from "~/lib/ownership/ownership.server";

import type { Route } from "./+types/profile.organizations";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "My organizations - Kintrae") }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/organizations"),
  );
  const [organizations, claims] = await Promise.all([
    listManagedOrganizations(supabase, user.id),
    listOwnOrganizationClaims(supabase, user.id),
  ]);

  return data({ claims, locale, organizations }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireUser(
    request,
    localizePath(locale, "/profile/organizations"),
  );
  const formData = await request.formData();

  if (formData.get("intent") === "relinquish") {
    await relinquishOrganizationOwnership(supabase, String(formData.get("organizationId") ?? ""));
  }

  return redirect(localizePath(locale, "/profile/organizations"), { headers });
}

export default function ProfileOrganizations({ loaderData }: Route.ComponentProps) {
  return (
    <MyOrganizationsPage claims={loaderData.claims} organizations={loaderData.organizations} />
  );
}
