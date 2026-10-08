import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import * as styles from "./profile-completion-card.css";
import { useProfileCompletionCopy } from "./use-profile-completion-copy";

import type {
  ProfileCompletion,
  ProfileCompletionItemId,
} from "~/lib/organizations/profile-completion";

type Props = {
  completion: ProfileCompletion;
  fieldIds?: Partial<Record<ProfileCompletionItemId, string>>;
};

export function ProfileCompletionCard({ completion, fieldIds }: Props) {
  const { t } = useTranslation();
  const copy = useProfileCompletionCopy();
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const complete = completion.percent === 100;
  const title = complete ? t("Your profile is complete") : t("Complete your profile");

  return (
    <section className={styles.bar} aria-label={t("Profile completion")}>
      {expanded ? (
        <ul className={styles.list} id={listId}>
          {completion.items.map((item) => {
            const fieldId = fieldIds?.[item.id];
            const isNext = completion.nextItem?.id === item.id;
            const className = [
              styles.item,
              item.done ? "" : styles.itemTodo,
              isNext ? styles.itemNext : "",
            ].join(" ");
            const content = (
              <>
                <span
                  className={`${styles.check} ${item.done ? styles.checkDone : ""}`}
                  aria-hidden
                >
                  {item.done ? "✓" : ""}
                </span>
                <span className={`${styles.itemLabel} ${item.done ? styles.itemLabelDone : ""}`}>
                  {copy.label(item.id)}
                  <span className={styles.visuallyHidden}>
                    {" "}
                    {item.done ? t("Done") : t("To do")}
                  </span>
                </span>
                {item.key && !item.done ? (
                  <span className={styles.importantChip}>{t("Important")}</span>
                ) : null}
              </>
            );

            return (
              <li key={item.id}>
                {!item.done && fieldId ? (
                  <a className={className} href={`#${fieldId}`}>
                    {content}
                  </a>
                ) : (
                  <div className={className}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
      <button
        aria-controls={expanded ? listId : undefined}
        aria-expanded={expanded}
        className={styles.toggle}
        onClick={() => setExpanded((open) => !open)}
        type="button"
      >
        <span className={styles.title}>{title}</span>
        <span
          className={styles.track}
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion.percent}
        >
          <span
            className={`${styles.fill} ${complete ? styles.fillComplete : ""}`}
            style={{ width: `${completion.percent}%` }}
          />
        </span>
        <span className={styles.percent}>{completion.percent}%</span>
        {completion.nextItem ? (
          <span className={styles.next}>
            {t("Next step")}: {copy.label(completion.nextItem.id)}
          </span>
        ) : null}
        <span className={`${styles.chevron} ${expanded ? styles.chevronOpen : ""}`} aria-hidden>
          ▴
        </span>
      </button>
    </section>
  );
}
