import { useState } from "react";
import { useTranslation } from "react-i18next";

import * as styles from "./results-panel.css";

import type { OrganizationType } from "~/lib/organizations/types";

export function OrganizationTypeFilterChip({
  organizationType,
  onOrganizationTypeChange,
}: {
  organizationType: OrganizationType | "all";
  onOrganizationTypeChange: (value: OrganizationType | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label =
    organizationType === "all"
      ? t("All types")
      : organizationType === "space"
        ? t("Space")
        : t("Initiative");

  return (
    <div className={styles.filterChipWrap}>
      <button
        type="button"
        className={styles.filterChip}
        onClick={() => setOpen((value) => !value)}
      >
        {label} ▾
      </button>
      {open ? (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={() => setOpen(false)}
            type="button"
          />
          <div className={styles.popover} role="listbox">
            <div className={styles.popoverList}>
              {(["space", "initiative", "all"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onOrganizationTypeChange(value);
                    setOpen(false);
                  }}
                >
                  {value === "all"
                    ? t("All types")
                    : value === "space"
                      ? t("Space")
                      : t("Initiative")}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
