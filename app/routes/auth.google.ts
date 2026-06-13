import { redirect } from "react-router";

import { getSafeReturnPath } from "~/lib/auth/redirects";
import { localeFromPathname, localizePath } from "~/lib/i18n";
import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

import type { Route } from "./+types/auth.google";

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const callbackUrl = new URL("/auth/callback", requestUrl.origin);
  callbackUrl.searchParams.set("next", next);

  const { headers, supabase } = createSupabaseServerClient(request);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl.toString(),
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) {
    const locale =
      localeFromPathname(next) ?? (await resolveSupabaseRequestLocale(request, supabase));
    const loginUrl = new URL(localizePath(locale, "/login"), requestUrl.origin);
    loginUrl.searchParams.set("error", "oauth_start_failed");
    loginUrl.searchParams.set("next", next);

    return redirect(`${loginUrl.pathname}${loginUrl.search}`, { headers });
  }

  return redirect(data.url, { headers });
}
