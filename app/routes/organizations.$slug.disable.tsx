import { data, redirect } from "react-router";

import { OrganizationDisablePage } from "~/features/review/components/organization-disable-page";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { parseArchiveReason } from "~/lib/organizations/archive-reason";
import { archiveOrganization, getArchivableOrganization } from "~/lib/organizations/archive.server";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/organizations.$slug.disable";

export function meta({ loaderData }: Route.MetaArgs) {
  const name = loaderData?.organization.name;

  return [
    { title: name ? `Disable: ${name} - Kintrae` : "Disable organization - Kintrae" },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/organizations/${params.slug}/disable`),
  );
  const organization = await getArchivableOrganization(supabase, params.slug);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return data({ organization }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/organizations/${params.slug}/disable`),
  );
  const organization = await getArchivableOrganization(supabase, params.slug);

  if (!organization) {
    throw new Response("Not found", { headers, status: 404 });
  }
  const formData = await request.formData();
  const reason = parseArchiveReason(formData.get("reason"));

  if (!reason || formData.get("confirm") !== "yes") {
    return data(
      { error: translate(locale, "Add a reason and confirm before disabling.") },
      { headers, status: 400 },
    );
  }

  try {
    await archiveOrganization(supabase, organization.id, reason);
  } catch (err) {
    console.error("Unable to disable organization.", err);

    return data(
      { error: translate(locale, "Could not disable the organization. Please try again.") },
      { headers, status: 500 },
    );
  }

  return redirect(`${localizePath(locale, "/review")}?disabled=1`, { headers });
}

export default function OrganizationDisableRoute({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <OrganizationDisablePage
      error={actionData?.error}
      name={loaderData.organization.name}
      slug={loaderData.organization.slug}
    />
  );
}
