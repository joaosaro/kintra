import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./empty-results.css";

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
      <ButtonLink to={localizedPath("/submissions/new")} variant="primary">
        {t("Add your organization")}
      </ButtonLink>
    </div>
  );
}
