import { data } from "react-router";

import { OrganizationProfile } from "~/features/organizations/components/organization-profile";
import { isCurator } from "~/lib/auth/require-curator.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import { getOrganizationBySlug } from "~/lib/organizations/organizations";
import {
  isOrganizationSaved,
  saveOrganization,
  unsaveOrganization,
} from "~/lib/saved/saved.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/organizations.$slug";

export async function loader({ params, request }: Route.LoaderArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const [organization, curatorAccess] = await Promise.all([
    getOrganizationBySlug(supabase, params.slug),
    isCurator(supabase),
  ]);
  if (!organization) throw new Response("Organization not found", { headers, status: 404 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const savedState = user ? await isOrganizationSaved(supabase, user.id, organization.id) : false;

  return data(
    {
      isCurator: curatorAccess,
      isSaved: savedState,
      isAuthenticated: user !== null,
      isOwner: user?.id === organization.ownerUserId,
      locale: normalizeLocale(params.language) ?? "pt",
      organization,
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
  const intent = formData.get("intent");
  const organization = await getOrganizationBySlug(supabase, params.slug);
  if (!organization) throw new Response("Not found", { headers, status: 404 });

  if (intent === "save") {
    await saveOrganization(supabase, user.id, organization.id);
    return data({ isSaved: true }, { headers });
  }
  if (intent === "unsave") {
    await unsaveOrganization(supabase, user.id, organization.id);
    return data({ isSaved: false }, { headers });
  }

  throw new Response("Bad request", { headers, status: 400 });
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  return [
    {
      title: loaderData
        ? `${loaderData.organization.name} - Kintra`
        : translate(locale, "Organization - Kintra"),
    },
    {
      name: "description",
      content:
        loaderData?.organization.description ?? translate(locale, "Local organization on Kintra."),
    },
  ];
}

export default function OrganizationRoute({ loaderData }: Route.ComponentProps) {
  return (
    <OrganizationProfile
      isAuthenticated={loaderData.isAuthenticated}
      isCurator={loaderData.isCurator}
      isOwner={loaderData.isOwner}
      isSaved={loaderData.isSaved}
      organization={loaderData.organization}
    />
  );
}
