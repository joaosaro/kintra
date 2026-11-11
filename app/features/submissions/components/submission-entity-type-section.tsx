import { useTranslation } from "react-i18next";

import { type OrganizationType, organizationTypes } from "~/lib/organizations/types";

import { ErrorText } from "./error-text";
import { organizationTypeLabels, type TKey } from "./submission-form-options";
import * as styles from "./submission-form.css";

import type { SubmissionFormSectionProps } from "./submission-form.types";

const organizationTypeDetails: Record<
  OrganizationType,
  { description: TKey; examples: readonly TKey[] }
> = {
  space: {
    description: "Centred on a permanent venue that people can visit.",
    examples: [
      "A cultural association with its own premises",
      "A cooperative bookshop",
      "A neighbourhood community centre",
    ],
  },
  initiative: {
    description: "Not tied to one venue: it meets in different places or online.",
    examples: [
      "A mutual-aid network",
      "A walking group that changes route",
      "A collective that meets in homes or cafés",
    ],
  },
};

export function SubmissionEntityTypeSection({ errors, values }: SubmissionFormSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span>00</span>
        <div>
          <h2>{t("What are you submitting?")}</h2>
          <p>{t("Choose the option that best describes it.")}</p>
        </div>
      </div>
      <div className={styles.fields}>
        <fieldset className={styles.entityTypeFieldset}>
          <legend>{t("Entity type")}</legend>
          <div className={styles.entityTypeOptions}>
            {organizationTypes.map((organizationType) => {
              const details = organizationTypeDetails[organizationType];
              const detailsId = `organization-type-${organizationType}-details`;

              return (
                <div key={organizationType} className={styles.entityTypeOption}>
                  <label className={styles.entityTypeOptionLabel}>
                    <input
                      type="radio"
                      name="organizationType"
                      value={organizationType}
                      defaultChecked={values.organizationType === organizationType}
                      aria-describedby={detailsId}
                      required
                    />
                    {t(organizationTypeLabels[organizationType])}
                  </label>
                  <div id={detailsId} className={styles.entityTypeOptionDetails}>
                    <p className={styles.entityTypeOptionDescription}>{t(details.description)}</p>
                    <p className={styles.entityTypeExamplesHeading}>{t("For example")}</p>
                    <ul className={styles.eligibilityExampleList}>
                      {details.examples.map((example) => (
                        <li key={example}>{t(example)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
          <ErrorText>{errors.organizationType}</ErrorText>
        </fieldset>
      </div>
    </section>
  );
}
