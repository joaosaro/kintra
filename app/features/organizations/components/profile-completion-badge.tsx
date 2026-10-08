import { useTranslation } from "react-i18next";

import * as styles from "./profile-completion-card.css";
import { useProfileCompletionCopy } from "./use-profile-completion-copy";

import type { ProfileCompletion } from "~/lib/organizations/profile-completion";

export function ProfileCompletionBadge({ completion }: { completion: ProfileCompletion }) {
  const { t } = useTranslation();
  const copy = useProfileCompletionCopy();
  const complete = completion.percent === 100;

  return (
    <div className={styles.badge}>
      <div className={styles.badgeRow}>
        <span>{t("Profile completion")}</span>
        <span>{completion.percent}%</span>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={t("Profile completion")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={completion.percent}
      >
        <div
          className={`${styles.fill} ${complete ? styles.fillComplete : ""}`}
          style={{ width: `${completion.percent}%` }}
        />
      </div>
      {completion.nextItem ? (
        <p className={styles.badgeNext}>
          {t("Next step")}: {copy.label(completion.nextItem.id)}
        </p>
      ) : null}
    </div>
  );
}
