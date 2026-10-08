import { useTranslation } from "react-i18next";

import { faqs } from "./about-content";
import * as styles from "./about-page.css";

export function FaqsTab() {
  const { t } = useTranslation();

  return (
    <section className={styles.faqSection}>
      <p className={styles.betaNote}>
        {t(
          "These criteria are still under beta consideration and may be revised as Kintrae evolves.",
        )}
      </p>
      <div className={styles.faqList}>
        {faqs.map((item) => (
          <article key={item.question as string} className={styles.faqItem}>
            <h2 className={styles.question}>{t(item.question)}</h2>
            <p className={styles.answer}>{t(item.answer)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
