import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import { legalLinkLabels } from "./legal-page-labels";
import * as styles from "./legal-page.css";

import type { LegalPageId } from "./legal-page";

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
            {t(legalLinkLabels[page])}
          </Link>
        </span>
      ))}
      .
    </p>
  );
}
