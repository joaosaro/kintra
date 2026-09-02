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
    <>
      <p className={styles.trustLine}>
        {isInitiativeMode ? t("Reviewed initiatives with public participation paths") : trustLine}
      </p>
      <div className={styles.meta}>
        <strong>
          {t(count === 1 ? "{{count}} result" : "{{count}} results", {
            count,
          })}
        </strong>
        <span>
          {isInitiativeMode ? t("Use topics, area, or filters") : t("Use map, search, or filters")}
        </span>
      </div>
    </>
  );
}
