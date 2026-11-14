import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-idea-detail.css";

type Props = {
  canDelete: boolean;
  canEdit: boolean;
  slug: string;
};

export function IdeaOwnerMenu({ canDelete, canEdit, slug }: Props) {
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

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className={styles.menuWrap}>
      <Button
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={t("Manage idea")}
        onClick={() => setOpen((value) => !value)}
        ref={triggerRef}
        iconOnly
        variant="quiet"
      >
        <Icon name="more-horizontal" />
      </Button>
      {open ? (
        <div className={styles.menu} ref={menuRef}>
          {canEdit ? (
            <Link className={styles.menuItem} to={localizedPath(`/ideas/${slug}/edit`)}>
              {t("Edit idea")}
            </Link>
          ) : null}
          {canDelete ? (
            <Form
              method="post"
              onSubmit={(event) => {
                if (!window.confirm(t("Delete this idea? This cannot be undone."))) {
                  event.preventDefault();
                }
              }}
            >
              <input name="intent" type="hidden" value="delete" />
              <button className={styles.menuItemDanger} type="submit">
                {t("Delete idea")}
              </button>
            </Form>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
