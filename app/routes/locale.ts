import { redirect } from "react-router";

import { localeCookie, localizePath, normalizeLocale, unlocalizePath } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/locale";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.locale);

  if (!locale) {
    throw new Response("Not found", { status: 404 });
  }

  const requestUrl = new URL(request.url);
  const next = requestUrl.searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const destination = localizePath(locale, unlocalizePath(safeNext));
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (!userError && user) {
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ locale })
      .eq("id", user.id);

    if (updateError) {
      throw new Response("Unable to save locale preference", { headers, status: 500 });
    }

    return redirect(destination, { headers });
  }

  headers.append("Set-Cookie", await localeCookie.serialize(locale));

  return redirect(destination, { headers });
}
