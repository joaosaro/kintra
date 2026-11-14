import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { FilterChipTrigger } from "~/features/discovery/components/filter-chip-trigger";
import * as styles from "~/features/discovery/components/filter-chip.css";

import { ideaStageOptions } from "../idea-stage";

import type { IdeaStage } from "../idea-stage";

export function IdeaStageFilterChip({
  inline = false,
  stage,
  onStageChange,
}: {
  inline?: boolean;
  stage: IdeaStage;
  onStageChange: (value: IdeaStage) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, popoverRef] });
  const selected = ideaStageOptions.find((option) => option.value === stage);

  return (
    <div className={styles.filterChipWrap}>
      <FilterChipTrigger
        ref={triggerRef}
        active={stage !== "all"}
        inline={inline}
        onClick={() => setOpen((value) => !value)}
      >
        {t(selected?.label ?? "All stages")} ▾
      </FilterChipTrigger>
      {open ? (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div className={styles.popover} ref={popoverRef} role="listbox">
            <div className={styles.popoverList}>
              {ideaStageOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onStageChange(option.value);
                    close();
                  }}
                >
                  {t(option.label)}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
