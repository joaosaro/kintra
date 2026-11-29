import { data, redirect } from "react-router";

import { RepresentativesPage } from "~/features/ownership/components/representatives-page";
import { isCurator } from "~/lib/auth/require-curator.server";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import { isRepresentative } from "~/lib/ownership/ownership.server";
import { handleRepresentativesIntent } from "~/lib/ownership/representative-actions.server";
import { listRepresentativesByEntry } from "~/lib/ownership/representatives.server";
import { isSameOriginRequest } from "~/lib/security/form-guard.server";
import { noindexMeta } from "~/lib/seo";
import { getSiteUrl } from "~/lib/site-url.server";

import type { Route } from "./+types/organizations.$slug.representatives";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Representatives - Kintrae") }, noindexMeta];
}

/** Only the organization's representatives and curators may use this page. */
async function requireTeamAccess(request: Request, language: string | undefined, slug: string) {
  const locale = normalizeLocale(language) ?? "pt";
  const path = localizePath(locale, `/organizations/${slug}/representatives`);
  const { headers, supabase, user } = await requireUser(request, path);
  const organization = await getOrganizationBySlug(supabase, slug);

  if (!organization || organization.isUmbrella) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const [curator, representative] = await Promise.all([
    isCurator(supabase),
    isRepresentative(supabase, user.id, organization.id),
  ]);

  if (!curator && !representative) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  return { curator, headers, locale, organization, path, representative, supabase, user };
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const { curator, headers, locale, organization, representative, supabase, user } =
    await requireTeamAccess(request, params.language, params.slug);
  const representatives = await listRepresentativesByEntry(supabase, [organization.id], {
    includeEmails: curator,
  });

  return data(
    {
      isCurator: curator,
      isRepresentative: representative,
      locale,
      organization: { name: organization.name, slug: organization.slug },
      representatives: representatives[organization.id] ?? [],
      viewerUserId: user.id,
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const { headers, locale, organization, path, supabase } = await requireTeamAccess(
    request,
    params.language,
    params.slug,
  );

  if (!isSameOriginRequest(request)) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  const result = await handleRepresentativesIntent({
    formData: await request.formData(),
    organizationId: organization.id,
    siteUrl: getSiteUrl(request),
    supabase,
  });

  if (result === "left") {
    return redirect(localizePath(locale, "/profile/organizations"), { headers });
  }

  if (result === "removed") {
    return redirect(path, { headers });
  }

  return data(result, { headers, status: "error" in result ? 400 : 200 });
}

export default function OrganizationRepresentatives({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  return <RepresentativesPage {...loaderData} result={actionData ?? null} />;
}
