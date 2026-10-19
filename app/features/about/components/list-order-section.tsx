import { useTranslation } from "react-i18next";

import { useLocale } from "~/lib/i18n-react";

import { listOrderCriteria, listOrderNotes, listOrderReviewedOn } from "./about-content";
import * as styles from "./about-page.css";
import { formatTransparencyDate } from "./transparency-format";

export function ListOrderSection() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section className={styles.transparencyCard} aria-labelledby="transparency-order-title">
      <header className={styles.transparencyHeader}>
        <p className={styles.kicker}>{t("Algorithm")}</p>
        <h2 className={styles.question} id="transparency-order-title">
          {t("How the community list is ordered")}
        </h2>
        <p className={styles.transparencyMeta}>
          {t("Last reviewed on {{date}}", {
            date: formatTransparencyDate(locale, listOrderReviewedOn),
          })}
        </p>
      </header>
      <p className={styles.answer}>
        {t(
          "Without a search, each community gets points for the criteria below, and the list goes from most to fewest points.",
        )}
      </p>
      <ol className={styles.criteriaList}>
        {listOrderCriteria.map((criterion) => (
          <li className={styles.criterion} key={criterion.title}>
            <div className={styles.criterionHeader}>
              <h3 className={styles.criterionTitle}>{t(criterion.title)}</h3>
              <span className={styles.criterionPoints}>
                {t(criterion.upTo ? "Up to {{points}} points" : "{{points}} points", {
                  points: criterion.points,
                })}
              </span>
            </div>
            <p className={styles.criterionBody}>{t(criterion.body)}</p>
            {criterion.fields ? (
              <ul className={styles.criterionFields}>
                {criterion.fields.map((field) => (
                  <li className={styles.criterionField} key={field.label}>
                    <span>{t(field.label)}</span>
                    <span className={styles.criterionPoints}>
                      {t("{{points}} points", { points: field.points })}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ol>
      <p className={styles.betaNote}>{t("Transparency order strict priority")}</p>
      <ul className={styles.orderNotes}>
        {listOrderNotes.map((note) => (
          <li key={note}>{t(note)}</li>
        ))}
      </ul>
      <p className={styles.answer}>
        {t("Nobody pays for a better position: the order depends only on the criteria above.")}
      </p>
    </section>
  );
}
