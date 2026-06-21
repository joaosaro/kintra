import type { SupportedLocale } from "~/lib/i18n";

export type LocalizedValue = {
  fallbackLocale: SupportedLocale | null;
  value: string;
};

export function resolveLocalizedValue(
  locale: SupportedLocale,
  values: Partial<Record<SupportedLocale, unknown>>,
  legacyValue?: unknown,
): LocalizedValue {
  const requestedValue = normalizedText(values[locale]);

  if (requestedValue) {
    return { fallbackLocale: null, value: requestedValue };
  }

  const fallbackLocale: SupportedLocale = locale === "pt" ? "en" : "pt";
  const fallbackValue = normalizedText(values[fallbackLocale]);

  if (fallbackValue) {
    return { fallbackLocale, value: fallbackValue };
  }

  const legacy = normalizedText(legacyValue);

  return {
    fallbackLocale: legacy && locale === "pt" ? "en" : null,
    value: legacy,
  };
}

function normalizedText(value: unknown) {
  return value == null ? "" : String(value).trim();
}
