import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink, IconButton } from "~/components/ui/button";

import * as styles from "./join-prompt.css";

type JoinPromptCardProps = {
  loginPath: string;
  onAccept: () => void;
  onClose: () => void;
};

/**
 * The invitation itself. Not a dialog: it has no backdrop and never takes
 * focus, so the page stays fully usable around it.
 */
export function JoinPromptCard({ loginPath, onAccept, onClose }: JoinPromptCardProps) {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <aside className={styles.prompt} aria-labelledby={titleId}>
      <div className={styles.body}>
        <p className={styles.title} id={titleId}>
          {t("Found a few communities you like?")}
        </p>
        <p className={styles.text}>
          {t(
            "Create an account to save them and see who is connected to each one. No password needed.",
          )}
        </p>
        <ButtonLink
          className={styles.action}
          size="sm"
          to={loginPath}
          variant="primary"
          onClick={onAccept}
        >
          {t("Create an account")}
        </ButtonLink>
      </div>
      <IconButton
        aria-label={t("Close")}
        className={styles.close}
        onClick={onClose}
        size="sm"
        variant="quiet"
      >
        <Icon name="x" />
      </IconButton>
    </aside>
  );
}
