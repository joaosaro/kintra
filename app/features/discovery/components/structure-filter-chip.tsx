import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAnchoredPopover } from "~/components/ui/popover/use-anchored-popover";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";

import { FilterChipTrigger } from "./filter-chip-trigger";
import * as styles from "./filter-chip.css";
import { getUmbrellaLabel, umbrellaOptions, type TranslateLabel } from "./more-filters-options";

import type { UmbrellaStructureFilter } from "~/lib/organizations/types";

export function StructureFilterChip({
  umbrellaStructure,
  onUmbrellaStructureChange,
  inline = false,
}: {
  umbrellaStructure: UmbrellaStructureFilter;
  onUmbrellaStructureChange: (value: UmbrellaStructureFilter) => void;
  inline?: boolean;
}) {
  const { t } = useTranslation();
  const translateLabel = t as TranslateLabel;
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

  return (
    <div className={styles.filterChipWrap}>
      <FilterChipTrigger
        ref={triggerRef}
        active={umbrellaStructure !== "all"}
        inline={inline}
        onClick={() => setOpen((value) => !value)}
      >
        {umbrellaStructure === "all"
          ? t("Structure")
          : getUmbrellaLabel(umbrellaStructure, translateLabel)}{" "}
        ▾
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
              {umbrellaOptions.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onUmbrellaStructureChange(value);
                    close();
                  }}
                >
                  {getUmbrellaLabel(value, translateLabel)}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
