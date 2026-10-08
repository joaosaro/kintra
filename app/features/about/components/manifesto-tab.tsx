import { useTranslation } from "react-i18next";

import { manifestoParagraphs } from "./about-content";
import * as styles from "./about-page.css";

export function ManifestoTab() {
  const { t } = useTranslation();

  return (
    <section className={styles.manifestoSection}>
      <div className={styles.body}>
        {manifestoParagraphs.map((paragraph) => (
          <p key={paragraph} className={styles.para}>
            {t(paragraph)}
          </p>
        ))}
        <p className={styles.closing}>{t("Because belonging is also participating.")}</p>
      </div>
      <footer className={styles.footer}>
        <p className={styles.notice}>
          {t(
            "This manifesto is a working draft, co-written with AI assistance as part of the MVP.",
          )}
        </p>
      </footer>
    </section>
  );
}
