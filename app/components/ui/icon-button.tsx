import { Button, type ButtonProps } from "./button-component";
import * as styles from "./button.css";

import type { ReactNode } from "react";

export function IconButton({
  children,
  className,
  ...props
}: Omit<ButtonProps, "children"> & {
  "aria-label": string;
  children: ReactNode;
}) {
  return (
    <Button {...props} className={[styles.iconOnly, className ?? ""].filter(Boolean).join(" ")}>
      {children}
    </Button>
  );
}
