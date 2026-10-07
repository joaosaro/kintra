import { Outlet, useLocation } from "react-router";

import { LegalFooter } from "~/features/legal/components/legal-footer";
import { normalizeLocale, unlocalizePath } from "~/lib/i18n";

import type { Route } from "./+types/language-layout";

export function loader({ params }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language);

  if (!locale) {
    throw new Response("Not found", { status: 404 });
  }

  return { locale };
}

// The discovery landing and organization detail pages are full-bleed map/profile
// experiences; the global policy footer is suppressed there (still on every
// other localized page).
function shouldHideFooter(pathname: string) {
  const routePath = unlocalizePath(pathname);

  return routePath === "/" || /^\/organizations\/[^/]+$/.test(routePath);
}

export default function LanguageLayout() {
  const location = useLocation();

  return (
    <>
      <Outlet />
      {shouldHideFooter(location.pathname) ? null : <LegalFooter />}
    </>
  );
}
