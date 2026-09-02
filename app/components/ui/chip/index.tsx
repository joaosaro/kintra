import { IconButton } from "~/components/ui/button";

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
        <IconButton aria-label={removeLabel ?? "Remove"} onClick={onRemove} size="sm" type="button">
          ×
        </IconButton>
      ) : null}
    </span>
  );
}
