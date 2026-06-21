import { redirect } from "react-router";

import { getSafeReturnPath } from "~/lib/auth/redirects";
import { localeFromPathname, localizePath } from "~/lib/i18n";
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

  if (!code) {
    return redirect(await getLoginErrorRedirect("missing_oauth_code", next, request, supabase), {
      headers,
    });
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return redirect(await getLoginErrorRedirect("oauth_callback_failed", next, request, supabase), {
      headers,
    });
  }

  return redirect(next, { headers });
}
