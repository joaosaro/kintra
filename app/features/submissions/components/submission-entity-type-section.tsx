import { useTranslation } from "react-i18next";

import { organizationTypes } from "~/lib/organizations/types";

import { ErrorText } from "./error-text";
import { SubmissionEligibilityChecklist } from "./submission-eligibility-checklist";
import { organizationTypeLabels } from "./submission-form-options";
import * as styles from "./submission-form.css";

import type { SubmissionFormSectionProps } from "./submission-form.types";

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
          <p className={styles.entityTypeDescription}>
            {t(
              "Has a space: centered on a permanent venue, such as a cultural association or cooperative bookstore. No fixed space: not tied to one venue, such as a mutual-aid network or regular board game group.",
            )}
          </p>
          <div className={styles.entityTypeOptions}>
            {organizationTypes.map((organizationType) => (
              <label key={organizationType}>
                <input
                  type="radio"
                  name="organizationType"
                  value={organizationType}
                  defaultChecked={values.organizationType === organizationType}
                  required
                />
                {t(organizationTypeLabels[organizationType])}
              </label>
            ))}
          </div>
          <ErrorText>{errors.organizationType}</ErrorText>
        </fieldset>
        <SubmissionEligibilityChecklist />
      </div>
    </section>
  );
}
