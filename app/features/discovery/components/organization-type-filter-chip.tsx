import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAnchoredPopover } from "~/components/ui/popover/use-anchored-popover";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";

import { FilterChipTrigger } from "./filter-chip-trigger";
import * as styles from "./filter-chip.css";

import type { OrganizationType } from "~/lib/organizations/types";

export function OrganizationTypeFilterChip({
  organizationType,
  onOrganizationTypeChange,
  inline = false,
}: {
  organizationType: OrganizationType | "all";
  onOrganizationTypeChange: (value: OrganizationType | "all") => void;
  inline?: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, popoverRef] });
  const popoverPosition = useAnchoredPopover({
    // Inline (hero search bar): open against the whole search bar, not the chip.
    anchorSelector: inline ? "form" : undefined,
    open,
    popoverRef,
    triggerRef,
  });
  const label =
    organizationType === "all"
      ? t("All types")
      : organizationType === "space"
        ? t("Has a space")
        : t("No fixed space");

  return (
    <div className={styles.filterChipWrap}>
      <FilterChipTrigger
        ref={triggerRef}
        active={organizationType !== "all"}
        inline={inline}
        onClick={() => setOpen((value) => !value)}
      >
        {label} ▾
      </FilterChipTrigger>
      {open ? (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div
            className={styles.popover}
            ref={popoverRef}
            role="listbox"
            style={popoverPosition ?? undefined}
          >
            <div className={styles.popoverList}>
              {(["space", "initiative", "all"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onOrganizationTypeChange(value);
                    close();
                  }}
                >
                  {value === "all"
                    ? t("All types")
                    : value === "space"
                      ? t("Has a space")
                      : t("No fixed space")}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
