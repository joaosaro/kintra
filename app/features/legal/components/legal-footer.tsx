import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./legal-footer.css";
import { legalLinkLabels } from "./legal-page-labels";

import type { LegalPageId } from "./legal-page";

const footerPages: LegalPageId[] = [
  "privacy",
  "terms",
  "legal-notice",
  "data-rights",
  "cookies",
  "reporting",
  "accessibility",
  "outreach",
  "editorial-standards",
];

export function LegalFooter() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <footer className={styles.footer} aria-label={t("Kintrae policies")}>
      <p className={styles.label}>{t("Kintrae policies")}</p>
      <nav className={styles.links} aria-label={t("Policy links")}>
        {footerPages.map((page) => (
          <Link key={page} className={styles.link} to={localizedPath(`/legal/${page}`)}>
            {t(legalLinkLabels[page])}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
