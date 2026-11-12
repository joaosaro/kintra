import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";

import * as styles from "./text-link.css";

import type { LinkProps } from "react-router";

export type TextLinkProps = LinkProps & {
  /**
   * Opens the link in a new tab without sharing `window.opener` or the referrer,
   * shows an external-link icon and tells screen readers about the new tab.
   */
  external?: boolean;
};

/** A link inside running text: underlined and in the accent colour so it reads as a link. */
export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(function TextLink(
  { children, className, external = false, rel, target, ...props },
  ref,
) {
  const { t } = useTranslation();
  const linkRel = external
    ? [...new Set(["noopener", "noreferrer", ...(rel ? rel.split(/\s+/) : [])])].join(" ")
    : rel;

  return (
    <Link
      {...props}
      className={[styles.textLink, className].filter(Boolean).join(" ")}
      ref={ref}
      rel={linkRel}
      target={external ? "_blank" : target}
    >
      {children}
      {external ? (
        <>
          <Icon className={styles.externalIcon} name="external" />
          <span className={styles.visuallyHidden}>{t("(opens in a new tab)")}</span>
        </>
      ) : null}
    </Link>
  );
});
