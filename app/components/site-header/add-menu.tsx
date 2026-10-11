import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { Button, IconButton } from "~/components/ui/button";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./site-header.css";

type AddMenuProps = {
  /** Icon-only trigger for narrow headers. */
  compact?: boolean;
  current: boolean;
};

/** Header entry point for adding a community or starting an idea. */
export function AddMenu({ compact = false, current }: AddMenuProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, menuRef] });

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);

    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [close, open]);

  const triggerProps = {
    "aria-expanded": open,
    "aria-haspopup": "menu" as const,
    onClick: () => setOpen((value) => !value),
    ref: triggerRef,
    type: "button" as const,
    variant: current ? ("primary" as const) : ("secondary" as const),
  };
  const items = [
    {
      description: t("A group that already exists"),
      icon: "users" as const,
      label: t("Community"),
      to: localizedPath("/submissions/new"),
    },
    {
      description: t("A proposal looking for people"),
      icon: "spark" as const,
      label: t("Idea"),
      to: localizedPath("/ideas/new"),
    },
  ];

  return (
    <div className={styles.addMenuAnchor}>
      {compact ? (
        <IconButton {...triggerProps} aria-label={t("Add")}>
          <Icon name="plus" />
        </IconButton>
      ) : (
        <Button {...triggerProps} leadingIcon={<Icon name="plus" />}>
          {t("Add")}
        </Button>
      )}
      {open ? (
        <div className={styles.addMenu} ref={menuRef} role="menu">
          {items.map((item) => (
            <Link
              className={styles.addMenuItem}
              key={item.to}
              onClick={close}
              role="menuitem"
              to={item.to}
            >
              <Icon name={item.icon} />
              <span>
                <strong>{item.label}</strong>
                <span>{item.description}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
