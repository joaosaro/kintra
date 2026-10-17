import { redirect } from "react-router";

import { parseLoginContext } from "~/lib/auth/login-context";
import { getSafeReturnPath } from "~/lib/auth/redirects";
import { localeFromPathname, localizePath } from "~/lib/i18n";
import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

export type OAuthProvider = "discord" | "google";

/**
 * Starts a PKCE OAuth sign-in and redirects to the provider. The callback URL
 * is built from the request origin so it works on every deployed domain.
 */
export async function startOAuthSignIn(request: Request, provider: OAuthProvider) {
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const context = parseLoginContext(requestUrl.searchParams.get("context"));
  const callbackUrl = new URL("/auth/callback", requestUrl.origin);
  callbackUrl.searchParams.set("next", next);
  if (context) {
    callbackUrl.searchParams.set("context", context);
  }

  const { headers, supabase } = createSupabaseServerClient(request);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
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
    if (context) {
      loginUrl.searchParams.set("context", context);
    }

    return redirect(`${loginUrl.pathname}${loginUrl.search}`, { headers });
  }

  return redirect(data.url, { headers });
}
