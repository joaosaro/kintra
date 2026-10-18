import { useTranslation } from "react-i18next";

import * as styles from "./discovery-headline.css";
import { title } from "./discovery-hero.css";

const wordKeys = [
  "Headline word: associations",
  "Headline word: collectives",
  "Headline word: cooperatives",
  "Headline word: mutual aid",
  "Headline word: communities",
] as const;

const passingWordKeys = wordKeys.slice(0, -1);
const finalWordKey = wordKeys[wordKeys.length - 1];

/**
 * Home title that cycles through kinds of community, each in its own colour,
 * before settling on "Communities near you". Runs once in CSS, so it works without JavaScript and
 * shows only the final phrase when reduced motion is requested.
 */
export function DiscoveryHeadline() {
  const { t } = useTranslation();

  return (
    <h1 className={title}>
      <span className={styles.wordSlot}>
        {passingWordKeys.map((key, index) => (
          <span
            aria-hidden="true"
            className={`${styles.passingWord} ${styles.wordTones[index] ?? ""}`}
            data-word={t(key)}
            key={key}
            style={{ animationDelay: `${index * styles.wordStepMs}ms` }}
          />
        ))}
        <span
          className={`${styles.finalWord} ${styles.wordTones[passingWordKeys.length] ?? ""}`}
          style={{ animationDelay: `${passingWordKeys.length * styles.wordStepMs}ms` }}
        >
          {t(finalWordKey)}
        </span>
      </span>{" "}
      <span className={styles.suffix}>{t("Headline: near you")}</span>
    </h1>
  );
}
