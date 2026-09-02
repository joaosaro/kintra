import { Button, type ButtonProps } from "./button-component";

import type { ReactNode } from "react";

export function IconButton({
  children,
  ...props
}: Omit<ButtonProps, "children"> & {
  "aria-label": string;
  children: ReactNode;
}) {
  return (
    <Button {...props} iconOnly>
      {children}
    </Button>
  );
}
