import { Outlet } from "react-router";

import { SiteFooter } from "~/components/site-footer";
import { ReplayPrompt } from "~/features/replay/replay-prompt";
import { normalizeLocale } from "~/lib/i18n";

import type { Route } from "./+types/language-layout";

export function loader({ params }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language);

  if (!locale) {
    throw new Response("Not found", { status: 404 });
  }

  return { locale };
}

// The footer sits below every page, full width. On the discovery pages the list
// + map fill the viewport, so it is only reached once the results list has been
// scrolled to its end (the list's scroll then chains to the page).
export default function LanguageLayout() {
  return (
    <>
      <ReplayPrompt />
      <Outlet />
      <SiteFooter />
    </>
  );
}
