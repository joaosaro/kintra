import { useTranslation } from "react-i18next";

import * as styles from "./discovery-results-meta.css";

type DiscoveryResultsMetaProps = {
  count: number;
  isInitiativeMode: boolean;
  trustLine: string;
};

export function DiscoveryResultsMeta({
  count,
  isInitiativeMode,
  trustLine,
}: DiscoveryResultsMetaProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.meta}>
      <strong>{t("Results")}</strong>
      <span>{t(count === 1 ? "{{count}} community" : "{{count}} communities", { count })}</span>
      <p className={styles.trustLine}>
        {isInitiativeMode ? t("Reviewed participation paths") : trustLine}
      </p>
    </div>
  );
}
