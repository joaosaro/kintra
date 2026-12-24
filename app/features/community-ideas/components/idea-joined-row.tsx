import { useTranslation } from "react-i18next";

import { getCommunityIdeaParticipationLabel } from "~/lib/community-ideas/validation";

import * as styles from "./community-idea-detail.css";
import { IdeaMemberAvatar } from "./idea-member-avatar";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  idea: CommunityIdeaDetail;
  isAuthenticated: boolean;
  isParticipant: boolean;
};

const maxAvatars = 8;
const maxHiddenAvatars = 5;

/**
 * Who joined. `idea.members` only holds people the server let this viewer see;
 * everyone else is a blurred placeholder so the count still adds up.
 */
export function IdeaJoinedRow({ idea, isAuthenticated, isParticipant }: Props) {
  const { t } = useTranslation();

  if (idea.memberCount === 0) {
    return (
      <div className={styles.joined}>
        <p className={styles.joinedText}>{t("Be the first to join")}</p>
      </div>
    );
  }

  const shownMembers = idea.members.slice(0, maxAvatars);
  const hiddenAvatars = Math.min(idea.hiddenMemberCount, maxHiddenAvatars);
  const hiddenNote =
    idea.hiddenMemberCount === 0
      ? null
      : !isAuthenticated
        ? t("Sign in and join to see who is here.")
        : isParticipant
          ? t(
              idea.hiddenMemberCount === 1
                ? "{{count}} person joined privately."
                : "{{count}} people joined privately.",
              { count: idea.hiddenMemberCount },
            )
          : t("Join to see who is here.");

  return (
    <div className={styles.joined}>
      {shownMembers.length + hiddenAvatars > 0 ? (
        <span className={styles.avatarStack} aria-hidden="true">
          {shownMembers.map((member) => (
            <IdeaMemberAvatar key={member.id} member={member} titled />
          ))}
          {Array.from({ length: hiddenAvatars }, (_, index) => (
            <span className={styles.avatarHidden} key={index} />
          ))}
        </span>
      ) : null}
      <p className={styles.joinedText}>
        <strong>
          {t(idea.memberCount === 1 ? "{{count}} person joined" : "{{count}} joined", {
            count: idea.memberCount,
          })}
        </strong>
        {hiddenNote ? <span> · {hiddenNote}</span> : null}
      </p>
      {idea.members.length > 0 ? (
        <details className={styles.joinedList}>
          <summary>{t("See who joined")}</summary>
          <ul>
            {idea.members.map((member) => (
              <li key={member.id}>
                <IdeaMemberAvatar member={member} />
                <div>
                  <strong data-replay="mask">{member.displayName}</strong>
                  {" · "}
                  {t(getCommunityIdeaParticipationLabel(member.participationType) as TKey)}
                  {member.introNote ? <p data-replay="mask">{member.introNote}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
