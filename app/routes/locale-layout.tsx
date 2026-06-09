import { Outlet } from "react-router";

import type { Route } from "./+types/locale-layout";
import { normalizeLocale } from "~/lib/i18n";

export function loader({ params }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.locale);
  if (!locale) throw new Response("Not found", { status: 404 });
  return { locale };
}

export default function LocaleLayout() {
  return <Outlet />;
}
