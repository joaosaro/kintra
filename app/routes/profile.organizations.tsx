import { data, redirect } from "react-router";

import { MyOrganizationsPage } from "~/features/ownership/components/my-organizations-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { isMyOrganizationsActionError } from "~/lib/ownership/action-errors";
import { handleMyOrganizationsIntent } from "~/lib/ownership/my-organizations-actions.server";
import {
  listManagedOrganizations,
  listOwnOrganizationClaims,
  listRepresentedEntryIds,
} from "~/lib/ownership/ownership.server";
import { listOwnOrganizationRemovalRequests } from "~/lib/ownership/removal-requests.server";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/profile.organizations";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "My organizations - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/organizations"),
  );
  const [organizations, representedIds, claims] = await Promise.all([
    listManagedOrganizations(supabase, user.id),
    // Includes archived organizations, whose removal requests stay visible.
    listRepresentedEntryIds(supabase, user.id),
    listOwnOrganizationClaims(supabase, user.id),
  ]);
  const removalRequests = await listOwnOrganizationRemovalRequests(
    supabase,
    user.id,
    representedIds,
  );

  return data({ claims, locale, organizations, removalRequests }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireUser(
    request,
    localizePath(locale, "/profile/organizations"),
  );
  const error = await handleMyOrganizationsIntent(supabase, await request.formData());

  if (error) {
    return data({ error }, { headers, status: 400 });
  }

  return redirect(localizePath(locale, "/profile/organizations"), { headers });
}

export default function ProfileOrganizations({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <MyOrganizationsPage
      actionError={isMyOrganizationsActionError(actionData?.error) ? actionData.error : null}
      claims={loaderData.claims}
      organizations={loaderData.organizations}
      removalRequests={loaderData.removalRequests}
    />
  );
}
