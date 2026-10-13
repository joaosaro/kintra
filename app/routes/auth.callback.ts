import { redirect } from "react-router";

import { getSafeReturnPath } from "~/lib/auth/redirects";
import { localeFromPathname, localizePath } from "~/lib/i18n";
import { notifyUserRegistration } from "~/lib/notifications/admin-notifications.server";
import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

import type { Route } from "./+types/auth.callback";

async function getLoginErrorRedirect(
  error: string,
  next: string,
  request: Request,
  supabase: ReturnType<typeof createSupabaseServerClient>["supabase"],
) {
  const search = new URLSearchParams({ error, next });
  const locale =
    localeFromPathname(next) ?? (await resolveSupabaseRequestLocale(request, supabase));

  return `${localizePath(locale, "/login")}?${search.toString()}`;
}

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const code = requestUrl.searchParams.get("code");
  const { headers, supabase } = createSupabaseServerClient(request);
  const providerError = requestUrl.searchParams.get("error");

  if (providerError) {
    const error = providerError === "access_denied" ? "oauth_cancelled" : "oauth_callback_failed";

    return redirect(await getLoginErrorRedirect(error, next, request, supabase), { headers });
  }

  if (!code) {
    return redirect(await getLoginErrorRedirect("missing_oauth_code", next, request, supabase), {
      headers,
    });
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return redirect(await getLoginErrorRedirect("oauth_callback_failed", next, request, supabase), {
      headers,
    });
  }

  const user = data.user;
  const createdAt = user?.created_at ? new Date(user.created_at).getTime() : null;
  const lastSignInAt = user?.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : null;
  const isNewRegistration =
    Boolean(user) &&
    createdAt !== null &&
    lastSignInAt !== null &&
    Math.abs(lastSignInAt - createdAt) < 60_000;

  if (user && isNewRegistration) {
    await notifyUserRegistration(user);
  }

  return redirect(next, { headers });
}
