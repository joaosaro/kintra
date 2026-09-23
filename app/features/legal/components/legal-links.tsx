import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./legal-page.css";

import type { LegalPageId } from "./legal-page";
import type en from "~/locales/en";

const labels: Record<LegalPageId, keyof typeof en> = {
  privacy: "Privacy notice",
  terms: "Terms of use",
  "legal-notice": "Legal identity",
  "data-rights": "Data rights",
  cookies: "Storage and cookies",
  reporting: "Report content",
  accessibility: "Accessibility",
  outreach: "Outreach",
  "editorial-standards": "Editorial standards",
};

export function LegalLinks({ pages }: { pages: LegalPageId[] }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <p className={styles.contextual}>
      {t("Related information")}
      {": "}
      {pages.map((page, index) => (
        <span key={page}>
          {index > 0 ? ", " : null}
          <Link className={styles.contextualLink} to={localizedPath(`/legal/${page}`)}>
            {t(labels[page])}
          </Link>
        </span>
      ))}
      .
    </p>
  );
}
