import { forwardRef } from "react";

import { Button } from "~/components/ui/button";

import * as styles from "./filter-chip.css";

import type { ReactNode } from "react";

type FilterChipTriggerProps = {
  active?: boolean;
  children: ReactNode;
  icon?: ReactNode;
  /** Render as a quiet text trigger for embedding inside the search bar. */
  inline?: boolean;
  onClick: () => void;
  /** Inline only: give this trigger more weight (e.g. location). */
  prominent?: boolean;
};

/**
 * Shared trigger for the discovery filter dropdowns — a bordered chip by
 * default, or a quiet inline text trigger when it lives inside the search bar.
 */
export const FilterChipTrigger = forwardRef<HTMLButtonElement, FilterChipTriggerProps>(
  function FilterChipTrigger(
    { active = false, children, icon, inline = false, onClick, prominent = false },
    ref,
  ) {
    if (!inline) {
      return (
        <Button
          ref={ref}
          type="button"
          size="sm"
          variant={active ? "primary" : "secondary"}
          leadingIcon={icon}
          onClick={onClick}
        >
          {children}
        </Button>
      );
    }

    const className = [
      styles.inlineTrigger,
      prominent ? styles.inlineTriggerProminent : "",
      active ? styles.inlineTriggerActive : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button ref={ref} type="button" className={className} onClick={onClick}>
        {icon}
        <span className={styles.inlineTriggerLabel}>{children}</span>
      </button>
    );
  },
);
