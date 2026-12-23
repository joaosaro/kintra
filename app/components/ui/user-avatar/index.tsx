import * as styles from "~/components/site-header/site-header.css";

import type { AuthUser } from "~/lib/auth/user";

export function UserAvatar({ user }: { user: AuthUser }) {
  return user.avatarUrl ? (
    <img
      data-replay="hide"
      className={styles.avatarImage}
      src={user.avatarUrl}
      alt=""
      referrerPolicy="no-referrer"
    />
  ) : (
    <span data-replay="hide" className={styles.avatarFallback} aria-hidden="true">
      {user.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
