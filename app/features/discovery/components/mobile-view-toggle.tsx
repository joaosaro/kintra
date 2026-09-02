import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";

import * as styles from "./discovery-shell.css";

type MobileViewToggleProps = {
  isInitiativeMode: boolean;
  onToggle: () => void;
  view: "list" | "map";
};

export function MobileViewToggle({ isInitiativeMode, onToggle, view }: MobileViewToggleProps) {
  const { t } = useTranslation();

  return (
    <div className={isInitiativeMode ? `${styles.toggleButton} ${styles.toggleButtonHidden}` : styles.toggleButton}>
      <Button
        leadingIcon={<Icon name={view === "list" ? "map-pin" : "grid"} />}
        type="button"
        variant="primary"
        onClick={onToggle}
      >
        {view === "list" ? t("Map") : t("List")}
      </Button>
    </div>
  );
}
