import { redirect } from "react-router";

import { localizePath, resolveRequestLocale } from "~/lib/i18n";

import type { Route } from "./+types/legacy-redirect";

export async function loader({ request }: Route.LoaderArgs) {
  const locale = await resolveRequestLocale(request);
  const url = new URL(request.url);
  return redirect(`${localizePath(locale, url.pathname)}${url.search}`);
}
