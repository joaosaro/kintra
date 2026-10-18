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
  /** Trailing marker (e.g. ▾ or ×) kept outside the truncating label. */
  suffix?: ReactNode;
  title?: string;
};

/**
 * Shared trigger for the discovery filter dropdowns — a bordered chip by
 * default, or a quiet inline text trigger when it lives inside the search bar.
 */
export const FilterChipTrigger = forwardRef<HTMLButtonElement, FilterChipTriggerProps>(
  function FilterChipTrigger(
    { active = false, children, icon, inline = false, onClick, prominent = false, suffix, title },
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
          title={title}
        >
          {children}
          {suffix ? <> {suffix}</> : null}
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
      <button ref={ref} type="button" className={className} onClick={onClick} title={title}>
        {icon}
        <span className={styles.inlineTriggerLabel}>{children}</span>
        {suffix ? <span className={styles.inlineTriggerSuffix}>{suffix}</span> : null}
      </button>
    );
  },
);
