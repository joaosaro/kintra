import { redirect } from "react-router";

import type { Route } from "./+types/auth.callback";
import { getSafeReturnPath } from "~/lib/auth/redirects";
import { createSupabaseServerClient } from "~/lib/supabase.server";

function getLoginErrorRedirect(error: string, next: string) {
  const search = new URLSearchParams({ error, next });
  return `/login?${search.toString()}`;
}

export async function loader({ request }: Route.LoaderArgs) {
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const code = requestUrl.searchParams.get("code");
  const { headers, supabase } = createSupabaseServerClient(request);

  if (!code) {
    return redirect(getLoginErrorRedirect("missing_oauth_code", next), {
      headers,
    });
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return redirect(getLoginErrorRedirect("oauth_callback_failed", next), {
      headers,
    });
  }

  return redirect(next, { headers });
}
