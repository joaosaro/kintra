import { Icon } from "~/components/icons";

import * as styles from "./chip.css";

import type { HTMLAttributes, ReactNode } from "react";

export function Chip({
  children,
  className,
  onRemove,
  removeLabel,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  return (
    <span {...props} className={[styles.chip, className ?? ""].filter(Boolean).join(" ")}>
      {children}
      {onRemove ? (
        <button
          aria-label={removeLabel ?? "Remove"}
          className={styles.removeButton}
          onClick={onRemove}
          type="button"
        >
          <Icon name="x" />
        </button>
      ) : null}
    </span>
  );
}
