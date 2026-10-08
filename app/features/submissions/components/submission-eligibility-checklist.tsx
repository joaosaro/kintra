import { useTranslation } from "react-i18next";

import * as styles from "./submission-form.css";

export function SubmissionEligibilityChecklist() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="eligibility-heading" className={styles.eligibility}>
      <h2 id="eligibility-heading">{t("Before you submit")}</h2>
      <p>{t("Kintrae lists communities that are:")}</p>
      <ul>
        <li>
          <strong>{t("Open to others.")}</strong>{" "}
          {t(
            "Anyone who fits its criteria, manifesto or rules can take part, help out and help it grow.",
          )}
        </li>
        <li>
          <strong>{t("Not run for profit.")}</strong>{" "}
          {t(
            "Some people may be paid, but the group itself is built on community and volunteers, not on making money, even in disguised ways.",
          )}
        </li>
      </ul>
    </section>
  );
}
