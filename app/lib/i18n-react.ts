import { useTranslation } from "react-i18next";

import {
  localizePath,
  normalizeLocale,
  type SupportedLocale,
} from "~/lib/i18n";

export function useLocale(): SupportedLocale {
  const { i18n } = useTranslation();
  return normalizeLocale(i18n.resolvedLanguage ?? i18n.language) ?? "pt";
}

export function useLocalizedPath() {
  const locale = useLocale();
  return (path: string) => localizePath(locale, path);
}
