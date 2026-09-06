import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./discovery-contribution-prompt.css";

export function DiscoveryContributionPrompt() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <aside className={styles.prompt} aria-label={t("Help grow the map")}>
      <ButtonLink
        className={styles.action}
        leadingIcon={<Icon name="users" />}
        size="sm"
        to={localizedPath("/submissions/new")}
        variant="quiet"
      >
        {t("Add community")}
      </ButtonLink>
    </aside>
  );
}
