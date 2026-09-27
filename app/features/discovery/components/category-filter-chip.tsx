import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { categories } from "~/lib/organizations/fixtures";

import * as styles from "./filter-chip.css";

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
        <Button
          ref={triggerRef}
          type="button"
          size="sm"
          variant="primary"
          onClick={() => onCategoryChange("all")}
        >
          {t(selectedCat.label)} ×
        </Button>
      ) : (
        <Button ref={triggerRef} type="button" size="sm" onClick={() => setOpen((v) => !v)}>
          {t("Category")} ▾
        </Button>
      )}
      {open ? (
        <button
          aria-label={t("Close")}
          className={styles.popoverBackdrop}
          onClick={close}
          type="button"
        />
      ) : null}
      {!selectedCat ? (
        <div
          className={[styles.popover, open ? "" : styles.popoverClosed].filter(Boolean).join(" ")}
          ref={popoverRef}
          role="listbox"
        >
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
      ) : null}
    </div>
  );
}
