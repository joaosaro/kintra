import * as styles from "./community-idea-detail.css";

import type { CommunityIdeaMember } from "~/lib/community-ideas/types";

type Props = {
  member: CommunityIdeaMember;
  /** Shows the member's name as a tooltip, for avatars shown without a name beside them. */
  titled?: boolean;
};

export function IdeaMemberAvatar({ member, titled = false }: Props) {
  return (
    <span
      data-replay="hide"
      className={styles.avatar}
      title={titled ? member.displayName : undefined}
    >
      {member.avatarUrl ? (
        <img src={member.avatarUrl} alt="" referrerPolicy="no-referrer" />
      ) : (
        member.displayName.slice(0, 1).toUpperCase()
      )}
    </span>
  );
}
