import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAnchoredPopover } from "~/components/ui/popover/use-anchored-popover";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { useCategories } from "~/lib/categories/use-categories";

import { FilterChipTrigger } from "./filter-chip-trigger";
import * as styles from "./filter-chip.css";

import type { CategoryKey } from "~/lib/organizations/types";

export function CategoryFilterChip({
  category,
  onCategoryChange,
  inline = false,
}: {
  category: CategoryKey | "all";
  onCategoryChange: (value: CategoryKey | "all") => void;
  inline?: boolean;
}) {
  const { t } = useTranslation();
  const categories = useCategories();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectedCat = category !== "all" ? categories.list.find((c) => c.key === category) : null;
  const filtered = categories.list.filter((c) =>
    c.label.toLowerCase().includes(search.toLowerCase()),
  );

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, popoverRef] });
  const popoverPosition = useAnchoredPopover({
    // Inline (hero search bar): open against the whole search bar, not the chip.
    anchorSelector: inline ? "form" : undefined,
    open,
    popoverRef,
    triggerRef,
  });

  useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  return (
    <div className={styles.filterChipWrap}>
      {selectedCat ? (
        <FilterChipTrigger
          ref={triggerRef}
          active
          inline={inline}
          onClick={() => onCategoryChange("all")}
        >
          {selectedCat.label} ×
        </FilterChipTrigger>
      ) : (
        <FilterChipTrigger ref={triggerRef} inline={inline} onClick={() => setOpen((v) => !v)}>
          {t("Category")} ▾
        </FilterChipTrigger>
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
          style={popoverPosition ?? undefined}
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
                {item.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
