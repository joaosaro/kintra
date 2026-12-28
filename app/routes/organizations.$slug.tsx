import { data } from "react-router";

import { JoinPrompt } from "~/features/auth/components/join-prompt";
import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { isCurator } from "~/lib/auth/require-curator.server";
import { categoryRecordsFromMatches, createCategoryCatalog } from "~/lib/categories/catalog";
import { normalizeLocale, translate } from "~/lib/i18n";
import {
  getMemberAffiliation,
  getOrganizationConnections,
} from "~/lib/member-affiliations/member-affiliations.server";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import { handleOrganizationProfileAction } from "~/lib/organizations/profile-actions.server";
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  getOrganizationPlace,
  getOrganizationShareImage,
  getOrganizationTitlePlace,
} from "~/lib/organizations/structured-data";
import { isRepresentative } from "~/lib/ownership/ownership.server";
import { isOrganizationSaved } from "~/lib/saved/saved.server";
import { getSiteUrlFromMatches, seoMeta, siteName } from "~/lib/seo";
import { createSupabaseAdminClient, createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/organizations.$slug";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const [organization, curatorAccess] = await Promise.all([
    getOrganizationBySlug(supabase, params.slug, createSupabaseAdminClient()),
    isCurator(supabase),
  ]);

  if (!organization) {
    throw new Response("Organization not found", { headers, status: 404 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const savedState =
    user && organization.organizationType !== "umbrella_organization"
      ? await isOrganizationSaved(supabase, user.id, organization.id)
      : false;
  const memberAffiliation =
    user && organization.organizationType !== "umbrella_organization"
      ? await getMemberAffiliation(supabase, user.id, organization.id)
      : null;
  const isOwner = user ? await isRepresentative(supabase, user.id, organization.id) : false;
  const publicAffiliationStats =
    user && organization.organizationType !== "umbrella_organization"
      ? await getOrganizationConnections(supabase, organization.id)
      : { members: [], total: 0 };

  return data(
    {
      isCurator: curatorAccess,
      isSaved: savedState,
      isAuthenticated: user !== null,
      isOwner,
      locale,
      memberAffiliation,
      organization,
      publicAffiliationStats,
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return data({ error: "unauthenticated", isSaved: false }, { headers, status: 401 });
  }

  const formData = await request.formData();
  const result = await handleOrganizationProfileAction({
    formData,
    slug: params.slug,
    supabase,
    userId: user.id,
  });

  if (result.kind === "saved") {
    return data({ isSaved: result.isSaved }, { headers });
  }

  if (result.kind === "affiliation") {
    return data({ affiliation: result.affiliation }, { headers });
  }

  if (result.kind === "forbidden") {
    return data({ error: "forbidden" }, { headers, status: 403 });
  }

  if (result.kind === "bad_request") {
    throw new Response("Bad request", { headers, status: 400 });
  }

  throw new Response("Not found", { headers, status: 404 });
}

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  const organization = loaderData?.organization;

  if (!organization) {
    return seoMeta(
      { location, matches },
      { locale, title: translate(locale, "Organization - Kintrae"), noindex: true },
    );
  }

  const siteUrl = getSiteUrlFromMatches(matches);
  const pageUrl = `${siteUrl}${location.pathname}`;
  const place = getOrganizationPlace(organization);
  const titlePlace = getOrganizationTitlePlace(organization);
  const category = createCategoryCatalog(categoryRecordsFromMatches(matches), locale).get(
    organization.primaryCategory,
  ).label;

  return seoMeta(
    { location, matches },
    {
      locale,
      title: titlePlace
        ? translate(locale, "{{name}} in {{place}} - Kintrae", {
            name: organization.name,
            place: titlePlace,
          })
        : `${organization.name} - Kintrae`,
      description:
        organization.description ||
        (place
          ? translate(locale, "{{category}} community in {{place}}, listed on Kintrae.", {
              category,
              place,
            })
          : translate(locale, "Local organization on Kintrae.")),
      image: getOrganizationShareImage(organization),
      imageAlt: organization.name,
      type: "profile",
      jsonLd: [
        buildOrganizationJsonLd(organization, { category, pageUrl, siteUrl }),
        buildBreadcrumbJsonLd([
          { name: siteName, url: `${siteUrl}/${locale}` },
          {
            name: translate(locale, "Organizations"),
            url: `${siteUrl}/${locale}/organizations`,
          },
          { name: organization.name, url: pageUrl },
        ]),
      ],
    },
  );
}

export default function OrganizationRoute({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <OrganizationProfile
        isAuthenticated={loaderData.isAuthenticated}
        isCurator={loaderData.isCurator}
        isOwner={loaderData.isOwner}
        isSaved={loaderData.isSaved}
        memberAffiliation={loaderData.memberAffiliation}
        organization={loaderData.organization}
        publicAffiliationStats={loaderData.publicAffiliationStats}
      />
      {/* Umbrella pages are a list and map, which the prompt must not cover. */}
      {loaderData.organization.isUmbrella ? null : (
        <JoinPrompt
          isAuthenticated={loaderData.isAuthenticated}
          slug={loaderData.organization.slug}
        />
      )}
    </>
  );
}
