import { useTranslation } from "react-i18next";

import * as styles from "./submit-community-login-panel.css";

/** Tells signed-out contributors what the community form asks for before they sign in. */
export function SubmitCommunityLoginPanel() {
  const { t } = useTranslation();

  return (
    <div className={styles.panel}>
      <p className={styles.duration}>{t("About 5 minutes")}</p>
      <p className={styles.needs}>
        {t("You'll need the type of community, its name and where it is (city or neighborhood).")}
      </p>
      <p className={styles.note}>
        {t("Helpful if you have them: a description, how to join, contact details and photos.")}
      </p>
    </div>
  );
}
