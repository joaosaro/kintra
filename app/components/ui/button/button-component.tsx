import { Link } from "react-router";

import * as styles from "./button.css";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LinkProps } from "react-router";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  loading?: boolean;
  size?: keyof typeof styles.sizes;
  trailingIcon?: ReactNode;
  variant?: keyof typeof styles.variants;
};

type ButtonChromeProps = {
  className?: string;
  fullWidth?: boolean;
  size?: keyof typeof styles.sizes;
  variant?: keyof typeof styles.variants;
};

function getButtonClassName({
  className,
  fullWidth = false,
  size = "md",
  variant = "secondary",
}: ButtonChromeProps) {
  return [
    styles.button,
    styles.variants[variant],
    styles.sizes[size],
    fullWidth ? styles.fullWidth : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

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
      className={getButtonClassName({ className, fullWidth, size, variant })}
      disabled={disabled || loading}
      type={type}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}

export type ButtonLinkProps = LinkProps & {
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  size?: keyof typeof styles.sizes;
  trailingIcon?: ReactNode;
  variant?: keyof typeof styles.variants;
};

export function ButtonLink({
  children,
  className,
  fullWidth = false,
  leadingIcon,
  size = "md",
  trailingIcon,
  variant = "secondary",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={getButtonClassName({ className, fullWidth, size, variant })}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </Link>
  );
}
