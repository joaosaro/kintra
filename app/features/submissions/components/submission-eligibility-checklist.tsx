import { useTranslation } from "react-i18next";

import * as styles from "./submission-form.css";

const criteria = [
  {
    id: "open",
    title: "Open to others.",
    description:
      "Anyone who fits its criteria, manifesto or rules can take part, help out and help it grow.",
    fits: [
      "A residents' association anyone in the neighbourhood can join",
      "A running club that welcomes new people",
    ],
    doesNotFit: ["A private group of friends", "A club you can only join by invitation"],
  },
  {
    id: "nonprofit",
    title: "Not run for profit.",
    description:
      "Some people may be paid, but the group itself is built on community and volunteers, not on making money, even in disguised ways.",
    fits: [
      "A volunteer food bank with a paid coordinator",
      "An association whose fees only cover its costs",
    ],
    doesNotFit: [
      "A shop, studio or paid class",
      "A “community” that mainly exists to sell courses or products",
    ],
  },
  {
    id: "lasting",
    title: "Meant to last.",
    description:
      "More than a one-off project or a single material goal: people share a sense of belonging and keep it going together.",
    fits: ["A community garden looked after year after year", "A collective that meets regularly"],
    doesNotFit: ["A one-off event or fundraiser", "A campaign that ends once its goal is reached"],
  },
] as const;

export function SubmissionEligibilityChecklist() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="eligibility-heading" className={styles.eligibility}>
      <h3 id="eligibility-heading">{t("Before you submit")}</h3>
      <p>{t("Kintrae lists communities that are:")}</p>
      <ul className={styles.eligibilityCriteria}>
        {criteria.map((criterion) => (
          <li key={criterion.id} className={styles.eligibilityCriterion}>
            <p className={styles.eligibilityCriterionText}>
              <strong>{t(criterion.title)}</strong> {t(criterion.description)}
            </p>
            <div className={styles.eligibilityExamples}>
              <div>
                <h4 className={styles.eligibilityFitsHeading}>
                  <span aria-hidden="true">✓</span> {t("We list")}
                </h4>
                <ul className={styles.eligibilityExampleList}>
                  {criterion.fits.map((example) => (
                    <li key={example}>{t(example)}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className={styles.eligibilityExcludesHeading}>
                  <span aria-hidden="true">✗</span> {t("We don't list")}
                </h4>
                <ul className={styles.eligibilityExampleList}>
                  {criterion.doesNotFit.map((example) => (
                    <li key={example}>{t(example)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
