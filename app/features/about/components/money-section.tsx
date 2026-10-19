import { useTranslation } from "react-i18next";

import { useLocale } from "~/lib/i18n-react";

import { moneyReceived, moneySpent, moneyUpdatedOn } from "./about-content";
import * as styles from "./about-page.css";
import { formatEuros, formatTransparencyDate } from "./transparency-format";

function sumCents(entries: ReadonlyArray<{ amountCents: number }>) {
  return entries.reduce((total, entry) => total + entry.amountCents, 0);
}

export function MoneySection() {
  const { t } = useTranslation();
  const locale = useLocale();

  return (
    <section className={styles.transparencyCard} aria-labelledby="transparency-money-title">
      <header className={styles.transparencyHeader}>
        <p className={styles.kicker}>{t("Money")}</p>
        <h2 className={styles.question} id="transparency-money-title">
          {t("What Kintrae has received and spent")}
        </h2>
        <p className={styles.transparencyMeta}>
          {t("Last updated on {{date}}", { date: formatTransparencyDate(locale, moneyUpdatedOn) })}
        </p>
      </header>
      <dl className={styles.moneyTotals}>
        <div className={styles.moneyTotal}>
          <dt>{t("Received")}</dt>
          <dd>{formatEuros(locale, sumCents(moneyReceived))}</dd>
        </div>
        <div className={styles.moneyTotal}>
          <dt>{t("Spent")}</dt>
          <dd>{formatEuros(locale, sumCents(moneySpent))}</dd>
        </div>
      </dl>
      <div className={styles.moneyLedger}>
        <h3 className={styles.criterionTitle}>{t("Received")}</h3>
        {moneyReceived.length === 0 ? (
          <p className={styles.criterionBody}>
            {t("Kintrae has not received any donations, grants, or payments.")}
          </p>
        ) : (
          <ul className={styles.ledgerList}>
            {moneyReceived.map((entry) => (
              <li className={styles.ledgerRow} key={entry.label}>
                <span>{t(entry.label)}</span>
                <span className={styles.ledgerAmount}>
                  {formatEuros(locale, entry.amountCents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.moneyLedger}>
        <h3 className={styles.criterionTitle}>{t("Spent")}</h3>
        <ul className={styles.ledgerList}>
          {moneySpent.map((entry) => (
            <li className={styles.ledgerRow} key={entry.label}>
              <span>
                {t(entry.label)}
                <span className={styles.ledgerDetail}>{t(entry.detail)}</span>
              </span>
              <span className={styles.ledgerAmount}>{formatEuros(locale, entry.amountCents)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
