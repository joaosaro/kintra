import { Outlet } from "react-router";

import { LegalFooter } from "~/features/legal/components/legal-footer";
import { normalizeLocale } from "~/lib/i18n";

import type { Route } from "./+types/language-layout";

export function loader({ params }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language);

  if (!locale) {
    throw new Response("Not found", { status: 404 });
  }

  return { locale };
}

export default function LanguageLayout() {
  return (
    <>
      <Outlet />
      <LegalFooter />
    </>
  );
}
