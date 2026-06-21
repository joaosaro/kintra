import { useTranslation } from "react-i18next";

import { localeLabels, type SupportedLocale } from "~/lib/i18n";

import * as styles from "./language-badge.css";

export function LanguageBadge({ locale }: { locale: SupportedLocale | null }) {
  const { t } = useTranslation();

  if (!locale) {
    return null;
  }

  const label = t("Content shown in {{language}}", { language: localeLabels[locale] });

  return (
    <span aria-label={label} className={styles.badge} role="img" title={label}>
      {locale.toUpperCase()}
    </span>
  );
}
