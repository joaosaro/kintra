import { LegalPage, type LegalPageId } from "~/features/legal/components/legal-page";
import { normalizeLocale, translate } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";

import type { Route } from "./+types/legal.$page";
import type en from "~/locales/en";

const legalPages = new Set<LegalPageId>([
  "privacy",
  "terms",
  "legal-notice",
  "data-rights",
  "cookies",
  "reporting",
  "accessibility",
  "outreach",
  "editorial-standards",
]);

const titles: Record<LegalPageId, keyof typeof en> = {
  privacy: "Privacy notice",
  terms: "Terms of use",
  "legal-notice": "Legal identity",
  "data-rights": "Data rights",
  cookies: "Storage and cookies",
  reporting: "Report content",
  accessibility: "Accessibility",
  outreach: "Community contact",
  "editorial-standards": "Editorial standards",
};

export function meta({ params, loaderData, location, matches }: Route.MetaArgs) {
  const page = legalPages.has(params.page as LegalPageId)
    ? (params.page as LegalPageId)
    : "privacy";
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return seoMeta(
    { location, matches },
    { locale, title: `${translate(locale, titles[page])} - Kintrae` },
  );
}

export function loader({ params }: Route.LoaderArgs) {
  const page = params.page as LegalPageId;

  if (!legalPages.has(page)) {
    throw new Response("Not found", { status: 404 });
  }

  return { locale: normalizeLocale(params.language) ?? "pt", page };
}

export default function LegalRoute({ loaderData }: Route.ComponentProps) {
  return <LegalPage locale={loaderData.locale} page={loaderData.page} />;
}
