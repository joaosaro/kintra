import { data } from "react-router";

import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { isCurator } from "~/lib/auth/require-curator.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import {
  getMemberAffiliation,
  getPublicMemberAffiliationStats,
} from "~/lib/member-affiliations/member-affiliations.server";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import { handleOrganizationProfileAction } from "~/lib/organizations/profile-actions.server";
import { isOrganizationSaved } from "~/lib/saved/saved.server";
import { getApprovedOrganizationBySlug } from "~/lib/submissions/review.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/organizations.$slug";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const [organization, curatorAccess] = await Promise.all([
    getOrganizationBySlug(supabase, params.slug),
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
  const isOwner = user?.id === organization.ownerUserId;
  const canSeeAllAffiliations = user !== null && (curatorAccess || isOwner);
  const publicAffiliationStats =
    user && organization.organizationType !== "umbrella_organization"
      ? await getPublicMemberAffiliationStats(supabase, organization.id, {
          includePrivate: canSeeAllAffiliations,
        })
      : { members: [], relationships: [], total: 0 };
  const locationEdit =
    user && (curatorAccess || isOwner)
      ? await getApprovedOrganizationBySlug(supabase, params.slug)
      : null;

  return data(
    {
      isCurator: curatorAccess,
      isSaved: savedState,
      canSeeAllAffiliations,
      isAuthenticated: user !== null,
      isOwner,
      locationEdit,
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

  if (result.kind === "updated") {
    return data({ ok: true }, { headers });
  }

  if (result.kind === "forbidden") {
    return data({ error: "forbidden" }, { headers, status: 403 });
  }

  if (result.kind === "bad_request") {
    throw new Response("Bad request", { headers, status: 400 });
  }

  throw new Response("Not found", { headers, status: 404 });
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    {
      title: loaderData
        ? `${loaderData.organization.name} - Kintrae`
        : translate(locale, "Organization - Kintrae"),
    },
    {
      name: "description",
      content:
        loaderData?.organization.description ?? translate(locale, "Local organization on Kintrae."),
    },
  ];
}

export default function OrganizationRoute({ loaderData }: Route.ComponentProps) {
  return (
    <OrganizationProfile
      isAuthenticated={loaderData.isAuthenticated}
      canSeeAllAffiliations={loaderData.canSeeAllAffiliations}
      isCurator={loaderData.isCurator}
      isOwner={loaderData.isOwner}
      isSaved={loaderData.isSaved}
      locationEdit={loaderData.locationEdit}
      memberAffiliation={loaderData.memberAffiliation}
      organization={loaderData.organization}
      publicAffiliationStats={loaderData.publicAffiliationStats}
    />
  );
}
