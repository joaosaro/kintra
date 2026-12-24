import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink, IconButton } from "~/components/ui/button";
import { UserAvatar } from "~/components/ui/user-avatar";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./profile-nudge.css";
import { useProfileNudge } from "./use-profile-nudge";

import type { AuthUser } from "~/lib/auth/user";

type ProfileNudgeProps = {
  /** The header control the tip hangs from: the account picture or the mobile menu button. */
  placement: "account" | "menu";
  user: AuthUser;
};

/** One-time tip showing a member how they appear and how to find their profile later. */
export function ProfileNudge({ placement, user }: ProfileNudgeProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const titleId = useId();
  const { dismiss, isOpen } = useProfileNudge();

  if (!isOpen) {
    return null;
  }

  return (
    <aside className={styles.nudge[placement]} aria-labelledby={titleId}>
      <UserAvatar user={user} />
      <div className={styles.body}>
        <p className={styles.title} data-replay="mask" id={titleId}>
          {t("You appear as {{name}}", { name: user.name })}
        </p>
        <p className={styles.text}>
          {t("This is how your name and picture appear to other people on Kintrae.")}
        </p>
        <p className={styles.hint}>
          {placement === "account"
            ? t("To change them later, select your picture at the top and choose Your profile.")
            : t("To change them later, open Menu and choose Your profile.")}
        </p>
        <ButtonLink
          className={styles.action}
          size="sm"
          to={localizedPath("/profile/settings")}
          variant="primary"
          onClick={dismiss}
        >
          {t("Edit profile")}
        </ButtonLink>
      </div>
      <IconButton
        aria-label={t("Close")}
        className={styles.close}
        onClick={dismiss}
        size="sm"
        variant="quiet"
      >
        <Icon name="x" />
      </IconButton>
    </aside>
  );
}
