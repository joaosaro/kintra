import * as styles from "./button.css";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  loading?: boolean;
  size?: keyof typeof styles.sizes;
  trailingIcon?: ReactNode;
  variant?: keyof typeof styles.variants;
};

export function Button({
  children,
  className,
  disabled,
  fullWidth = false,
  leadingIcon,
  loading = false,
  size = "md",
  trailingIcon,
  type = "button",
  variant = "secondary",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={[
        styles.button,
        styles.variants[variant],
        styles.sizes[size],
        fullWidth ? styles.fullWidth : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      disabled={disabled || loading}
      type={type}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}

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
