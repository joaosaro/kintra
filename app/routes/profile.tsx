import { data, redirect } from "react-router";

import { UserProfile } from "~/features/profile/components/user-profile";
import { getAuthenticatedProfile } from "~/lib/auth/session.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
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

  let profile;

  try {
    profile = await getAuthenticatedProfile(supabase, user.id);
  } catch {
    throw new Response("Unable to load profile", { headers, status: 500 });
  }

  return data(
    {
      locale: normalizeLocale(params.language) ?? "pt",
      profile: {
        email: user.email ?? "",
        name: profile.name,
        role: profile.role,
      },
    },
    { headers },
  );
}

export default function Profile({ loaderData }: Route.ComponentProps) {
  return <UserProfile profile={loaderData.profile} />;
}
