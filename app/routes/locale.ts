import { redirect } from "react-router";

import {
  localeCookie,
  localizePath,
  normalizeLocale,
  unlocalizePath,
} from "~/lib/i18n";

import type { Route } from "./+types/locale";

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.locale);
  if (!locale) throw new Response("Not found", { status: 404 });

  const requestUrl = new URL(request.url);
  const next = requestUrl.searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const destination = localizePath(locale, unlocalizePath(safeNext));

  return redirect(destination, {
    headers: { "Set-Cookie": await localeCookie.serialize(locale) },
  });
}
