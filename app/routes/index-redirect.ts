import { redirect } from "react-router";

import type { Route } from "./+types/index-redirect";
import { resolveRequestLocale } from "~/lib/i18n";

export async function loader({ request }: Route.LoaderArgs) {
  const locale = await resolveRequestLocale(request);
  return redirect(`/${locale}`);
}
