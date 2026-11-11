import { forwardRef } from "react";
import { Link } from "react-router";

import * as styles from "./text-link.css";

import type { LinkProps } from "react-router";

export type TextLinkProps = LinkProps;

/** A link inside running text: underlined and in the accent colour so it reads as a link. */
export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(function TextLink(
  { className, ...props },
  ref,
) {
  return (
    <Link {...props} className={[styles.textLink, className].filter(Boolean).join(" ")} ref={ref} />
  );
});
