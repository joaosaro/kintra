import { data, redirect } from "react-router";

import { UserProfile } from "~/features/profile/components/user-profile";
import { getAuthenticatedProfile } from "~/lib/auth/session.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { listMemberAffiliations } from "~/lib/member-affiliations/member-affiliations.server";
import { listManagedOrganizations } from "~/lib/ownership/ownership.server";
import { noindexMeta } from "~/lib/seo";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/profile";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Profile - Kintrae") },
    {
      name: "description",
      content: translate(locale, "View your Kintrae account information."),
    },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    const profilePath = localizePath(locale, "/profile");
    const search = new URLSearchParams({ next: profilePath });

    return redirect(`${localizePath(locale, "/login")}?${search}`, { headers });
  }

  let affiliations;
  let profile;
  let organizations;

  try {
    [affiliations, profile, organizations] = await Promise.all([
      listMemberAffiliations(supabase, user.id),
      getAuthenticatedProfile(supabase, user.id),
      listManagedOrganizations(supabase, user.id),
    ]);
  } catch {
    throw new Response("Unable to load profile", { headers, status: 500 });
  }

  return data(
    {
      affiliations,
      organizations,
      locale: normalizeLocale(params.language) ?? "pt",
      profile: {
        avatarUrl: profile.avatarUrl,
        email: user.email ?? "",
        name: profile.name,
        role: profile.role,
      },
    },
    { headers },
  );
}

export default function Profile({ loaderData }: Route.ComponentProps) {
  return (
    <UserProfile
      affiliations={loaderData.affiliations}
      organizations={loaderData.organizations}
      profile={loaderData.profile}
    />
  );
}
