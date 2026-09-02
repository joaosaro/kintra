import { forwardRef } from "react";
import { Link } from "react-router";

import * as styles from "./button.css";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import type { LinkProps } from "react-router";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  fullWidth?: boolean;
  iconOnly?: boolean;
  leadingIcon?: ReactNode;
  loading?: boolean;
  size?: keyof typeof styles.sizes;
  trailingIcon?: ReactNode;
  variant?: keyof typeof styles.variants;
};

type ButtonChromeProps = {
  className?: string;
  fullWidth?: boolean;
  iconOnly?: boolean;
  size?: keyof typeof styles.sizes;
  variant?: keyof typeof styles.variants;
};

function getButtonClassName({
  className,
  fullWidth = false,
  iconOnly = false,
  size = "md",
  variant = "secondary",
}: ButtonChromeProps) {
  return [
    styles.button,
    styles.variants[variant],
    styles.sizes[size],
    fullWidth ? styles.fullWidth : "",
    iconOnly ? styles.iconOnly : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    children,
    className,
    disabled,
    fullWidth = false,
    iconOnly = false,
    leadingIcon,
    loading = false,
    size = "md",
    trailingIcon,
    type = "button",
    variant = "secondary",
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      className={getButtonClassName({ className, fullWidth, iconOnly, size, variant })}
      disabled={disabled || loading}
      ref={ref}
      type={type}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
});

export type ButtonLinkProps = LinkProps & {
  disabled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  size?: keyof typeof styles.sizes;
  trailingIcon?: ReactNode;
  variant?: keyof typeof styles.variants;
};

export function ButtonLink({
  children,
  className,
  disabled = false,
  fullWidth = false,
  leadingIcon,
  onClick,
  size = "md",
  trailingIcon,
  variant = "secondary",
  ...props
}: ButtonLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (disabled) {
      event.preventDefault();

      return;
    }

    onClick?.(event);
  }

  return (
    <Link
      {...props}
      aria-disabled={disabled || props["aria-disabled"] ? true : undefined}
      className={getButtonClassName({ className, fullWidth, size, variant })}
      onClick={handleClick}
      tabIndex={disabled ? -1 : props.tabIndex}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </Link>
  );
}
