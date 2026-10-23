import { data } from "react-router";

import { MemberProfilePage } from "~/features/members/components/member-profile-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { getMemberProfile } from "~/lib/members/member-profile.server";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/members.$id";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  const name = loaderData?.profile.displayName || translate(locale, "Kintrae member");

  return [{ title: `${name} - Kintrae` }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/members/${params.id}`),
  );

  let profile;

  try {
    profile = await getMemberProfile(supabase, params.id);
  } catch {
    throw new Response("Unable to load profile", { headers, status: 500 });
  }

  if (!profile) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return data({ isOwnProfile: profile.id === user.id, locale, profile }, { headers });
}

export default function MemberProfile({ loaderData }: Route.ComponentProps) {
  return <MemberProfilePage isOwnProfile={loaderData.isOwnProfile} profile={loaderData.profile} />;
}
