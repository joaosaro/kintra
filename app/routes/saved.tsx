import { data, redirect } from "react-router";

import { SavedPage } from "~/features/saved/components/saved-page";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { listSavedOrganizations } from "~/lib/saved/saved.server";
import { noindexMeta } from "~/lib/seo";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/saved";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Saved - Kintrae") },
    { name: "description", content: translate(locale, "Your saved organizations on Kintrae.") },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const savedPath = localizePath(locale, "/saved");
    const search = new URLSearchParams({ next: savedPath });

    return redirect(`${localizePath(locale, "/login")}?${search}`, { headers });
  }

  const organizations = await listSavedOrganizations(supabase, user.id);

  return data({ locale, organizations }, { headers });
}

export default function SavedRoute({ loaderData }: Route.ComponentProps) {
  return <SavedPage organizations={loaderData.organizations} />;
}
