import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./empty-results.css";

type EmptyResultsProps = {
  hasDirectoryContent: boolean;
  isInitiativeMode: boolean;
  onClearFilters: () => void;
};

export function EmptyResults({
  hasDirectoryContent,
  isInitiativeMode,
  onClearFilters,
}: EmptyResultsProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.empty}>
      <Icon name="search" />
      <p>
        {hasDirectoryContent
          ? t("No results match these filters. Try a broader place or interest.")
          : isInitiativeMode
            ? t("No communities without a fixed space found for this topic or area yet.")
            : t("No organizations found here yet.")}
      </p>
      {hasDirectoryContent ? (
        <Button onClick={onClearFilters} type="button" variant="primary">
          {t("Clear filters")}
        </Button>
      ) : (
        <ButtonLink to={localizedPath("/submissions/new")} variant="primary">
          {t("Add a community")}
        </ButtonLink>
      )}
    </div>
  );
}
