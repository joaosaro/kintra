import { Button } from "~/components/ui/button";
import { UserAvatar } from "~/components/ui/user-avatar";

import * as styles from "./site-header.css";

import type { Ref } from "react";
import type { AuthUser } from "~/lib/auth/user";

type AccountTriggerProps = {
  accountMenuOpen: boolean;
  accountPendingCount: number;
  onClick: () => void;
  triggerRef: Ref<HTMLButtonElement>;
  user: AuthUser;
};

export function AccountTrigger({
  accountMenuOpen,
  accountPendingCount,
  onClick,
  triggerRef,
  user,
}: AccountTriggerProps) {
  return (
    <Button
      ref={triggerRef}
      type="button"
      variant="quiet"
      aria-expanded={accountMenuOpen}
      aria-haspopup="menu"
      onClick={onClick}
    >
      <UserAvatar user={user} />
      <span className={styles.accountName} data-replay="mask">
        {user.name}
      </span>
      {accountPendingCount > 0 ? (
        <span className={styles.summaryPill}>{accountPendingCount}</span>
      ) : null}
    </Button>
  );
}
