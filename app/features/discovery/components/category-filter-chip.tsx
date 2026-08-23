import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { categories } from "~/lib/organizations/fixtures";

import * as styles from "./results-panel.css";

import type { CategoryKey } from "~/lib/organizations/types";

export function CategoryFilterChip({
  category,
  onCategoryChange,
}: {
  category: CategoryKey | "all";
  onCategoryChange: (value: CategoryKey | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectedCat = category !== "all" ? categories.find((c) => c.key === category) : null;
  const filtered = categories.filter((c) =>
    t(c.label).toLowerCase().includes(search.toLowerCase()),
  );

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, popoverRef] });

  useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  return (
    <div className={styles.filterChipWrap}>
      {selectedCat ? (
        <button
          ref={triggerRef}
          type="button"
          className={`${styles.filterChip} ${styles.filterChipActive}`}
          style={{
            background: selectedCat.tone,
            color: selectedCat.text,
            borderColor: selectedCat.tone,
          }}
          onClick={() => onCategoryChange("all")}
        >
          {t(selectedCat.label)} ×
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className={styles.filterChip}
          onClick={() => setOpen((v) => !v)}
        >
          {t("Category")} ▾
        </button>
      )}
      {open ? (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div className={styles.popover} ref={popoverRef} role="listbox">
            <input
              ref={searchInputRef}
              type="search"
              className={styles.popoverSearch}
              placeholder={t("Search categories...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className={styles.popoverList}>
              {filtered.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onCategoryChange(item.key);
                    close();
                  }}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
