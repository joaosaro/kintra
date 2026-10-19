import { data } from "react-router";

import { ProfileSettingsPage } from "~/features/profile/components/profile-settings-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import {
  getProfileSettings,
  runProfileSettingsAction,
} from "~/lib/profile/profile-settings.server";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/profile.settings";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Edit profile - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/settings"),
  );

  try {
    const settings = await getProfileSettings(supabase, user);

    return data({ locale, settings }, { headers });
  } catch {
    throw new Response("Unable to load profile", { headers, status: 500 });
  }
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/settings"),
  );
  const result = await runProfileSettingsAction(supabase, user, await request.formData());

  return data(result, { headers, status: result.ok ? 200 : 400 });
}

export default function ProfileSettingsRoute({ actionData, loaderData }: Route.ComponentProps) {
  return <ProfileSettingsPage result={actionData} settings={loaderData.settings} />;
}
