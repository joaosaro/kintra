import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import * as styles from "./discovery-shell.css";

/** Landing only: collapses the hero so list + map fill the height up to the header. */
export function ExpandListToggle({
  expanded,
  onToggle,
}: {
  expanded: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const label = expanded ? t("Show search") : t("Expand list");

  return (
    <div
      className={
        expanded ? `${styles.expandRail} ${styles.expandRailCollapsed}` : styles.expandRail
      }
    >
      <button
        type="button"
        className={styles.expandTab}
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <span
          className={
            expanded ? styles.expandBadge : `${styles.expandBadge} ${styles.expandBadgeUp}`
          }
          aria-hidden="true"
        >
          <Icon name="chevron-down" />
        </span>
        {label}
      </button>
    </div>
  );
}
