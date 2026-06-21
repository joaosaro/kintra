import { useState } from "react";
import { useTranslation } from "react-i18next";

import * as styles from "./results-panel.css";

import type { OrganizationLegalForm } from "~/lib/organizations/types";

export function OrganizationLegalFormFilterChip({
  organizationLegalForm,
  onOrganizationLegalFormChange,
}: {
  organizationLegalForm: OrganizationLegalForm | "all";
  onOrganizationLegalFormChange: (value: OrganizationLegalForm | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label =
    organizationLegalForm === "all"
      ? t("All legal forms")
      : organizationLegalForm === "association"
        ? t("Association")
        : organizationLegalForm === "cooperative"
          ? t("Cooperative")
          : t("Informal");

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
              {(["all", "association", "cooperative", "informal"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onOrganizationLegalFormChange(value);
                    setOpen(false);
                  }}
                >
                  {value === "all"
                    ? t("All legal forms")
                    : value === "association"
                      ? t("Association")
                      : value === "cooperative"
                        ? t("Cooperative")
                        : t("Informal")}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
