import type { SupportedLocale } from "~/lib/i18n";

// Plain "pt" formats euros the Brazilian way ("€ 7,94"); Kintrae is in Portugal.
const intlLocales: Record<SupportedLocale, string> = { en: "en", pt: "pt-PT" };

// Dates are stored as plain ISO days; format in UTC so SSR and the browser
// render the same day.
export function formatTransparencyDate(locale: SupportedLocale, isoDay: string) {
  return new Intl.DateTimeFormat(intlLocales[locale], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(isoDay));
}

export function formatEuros(locale: SupportedLocale, amountCents: number) {
  return new Intl.NumberFormat(intlLocales[locale], { style: "currency", currency: "EUR" }).format(
    amountCents / 100,
  );
}
