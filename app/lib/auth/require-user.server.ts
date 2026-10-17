import { redirect } from "react-router";

import { localizePath, resolveRequestLocale } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { LoginContext } from "~/lib/auth/login-context";

export async function requireUser(
  request: Request,
  returnPath: string,
  { context }: { context?: LoginContext } = {},
) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    const search = new URLSearchParams({ next: returnPath });

    if (context) {
      search.set("context", context);
    }
    const locale = await resolveRequestLocale(request);
    throw redirect(`${localizePath(locale, "/login")}?${search.toString()}`, {
      headers,
    });
  }

  return { headers, supabase, user };
}
