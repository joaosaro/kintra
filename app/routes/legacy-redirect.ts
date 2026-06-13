import { redirect } from "react-router";

import { localizePath } from "~/lib/i18n";
import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

import type { Route } from "./+types/legacy-redirect";

export async function loader({ request }: Route.LoaderArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const locale = await resolveSupabaseRequestLocale(request, supabase);
  const url = new URL(request.url);

  return redirect(`${localizePath(locale, url.pathname)}${url.search}`, { headers });
}
