import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./results-panel.css";

type EmptyResultsProps = {
  isInitiativeMode: boolean;
};

export function EmptyResults({ isInitiativeMode }: EmptyResultsProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.empty}>
      <Icon name="search" />
      <p>
        {isInitiativeMode
          ? t("No initiatives found for this topic or area yet.")
          : t("No organizations found here yet.")}
      </p>
      <Link to={localizedPath("/submissions/new")} className={styles.emptyAction}>
        {t("Add your organization")}
      </Link>
    </div>
  );
}
