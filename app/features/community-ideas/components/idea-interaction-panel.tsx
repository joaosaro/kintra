import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";

export function IdeaInteractionPanel({
  canPostUpdate,
  canReply,
  idea,
}: {
  canPostUpdate: boolean;
  canReply: boolean;
  idea: CommunityIdeaDetail;
}) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <h2>{t("Updates and interaction")}</h2>
      <div className={styles.stack}>
        {idea.updates.length === 0 ? (
          <p>{t("No organizer updates yet.")}</p>
        ) : (
          idea.updates.map((update) => (
            <article className={styles.timelineItem} key={update.id}>
              <small>
                {update.authorDisplayName} ·{" "}
                {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                  new Date(update.createdAt),
                )}
              </small>
              <p>{update.body}</p>
            </article>
          ))
        )}
      </div>

      {canPostUpdate ? (
        <Form className={styles.form} method="post">
          <input type="hidden" name="intent" value="add-update" />
          <div className={styles.field}>
            <label htmlFor="updateBody">{t("Post organizer update")}</label>
            <textarea id="updateBody" name="body" maxLength={1600} />
          </div>
          <button className={styles.secondary} type="submit">
            {t("Post update")}
          </button>
        </Form>
      ) : null}

      <div className={styles.stack}>
        <h2>{t("Member replies")}</h2>
        {idea.replies.length === 0 ? (
          <p>{t("No member replies yet.")}</p>
        ) : (
          idea.replies.map((reply) => (
            <article className={styles.timelineItem} key={reply.id}>
              <small>
                {reply.authorDisplayName} ·{" "}
                {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                  new Date(reply.createdAt),
                )}
              </small>
              <p>{reply.body}</p>
            </article>
          ))
        )}
      </div>

      {canReply ? (
        <Form className={styles.form} method="post">
          <input type="hidden" name="intent" value="add-reply" />
          <div className={styles.field}>
            <label htmlFor="replyBody">{t("Reply")}</label>
            <textarea id="replyBody" name="body" maxLength={1200} />
          </div>
          <button className={styles.secondary} type="submit">
            {t("Post reply")}
          </button>
        </Form>
      ) : null}
    </section>
  );
}
