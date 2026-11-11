import { useTranslation } from "react-i18next";

import { countedSteps, minutesLeft, submissionSteps } from "./submission-form-steps";
import * as styles from "./submission-form.css";

type SubmissionStepperProps = {
  current: number;
  /** Highest step index the user has reached; steps up to it can be revisited. */
  reached: number;
  onSelect: (index: number) => void;
};

export function SubmissionStepper({ current, reached, onSelect }: SubmissionStepperProps) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t("Submission progress")} className={styles.stepper}>
      <ol className={styles.stepperList}>
        {submissionSteps.map((step, index) => {
          const state = index === current ? "current" : index < current ? "done" : "upcoming";

          return (
            <li key={step.id}>
              <button
                type="button"
                className={styles.stepperItem[state]}
                aria-current={index === current ? "step" : undefined}
                disabled={index > reached}
                onClick={() => onSelect(index)}
              >
                <span className={styles.stepperMarker} aria-hidden="true">
                  {state === "done" ? "✓" : index}
                </span>
                <span className={styles.stepperLabel}>{t(step.label)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* The section heading right below names the step, so this line only adds position and time. */}
      <p className={styles.stepperStatus} aria-live="polite">
        {current === 0 ? (
          t("Takes about {{minutes}} min", { minutes: minutesLeft(0) })
        ) : (
          <>
            {t("Step {{current}} of {{total}}", { current, total: countedSteps })}
            <span className={styles.stepperTime}>
              {t("About {{minutes}} min left", { minutes: minutesLeft(current) })}
            </span>
          </>
        )}
      </p>
    </nav>
  );
}
