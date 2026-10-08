import { useTranslation } from "react-i18next";

import * as styles from "./important-badge.css";

export function ImportantBadge() {
  const { t } = useTranslation();
  const tooltip = t("Optional, but it adds more relevance to the profile.");

  return (
    <button
      aria-label={`${t("Important")}. ${tooltip}`}
      className={styles.badge}
      data-tooltip={tooltip}
      type="button"
    >
      {t("Important")}
    </button>
  );
}
