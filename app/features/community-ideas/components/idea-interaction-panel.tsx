import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";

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
              <p className={styles.multiline}>{update.body}</p>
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
          <label className={styles.checkbox}>
            <input name="ageConfirmation" type="checkbox" value="yes" required />
            {t("I confirm I am at least 18 and will not post for someone under 18.")}
          </label>
          <p className={styles.hint}>
            {t("Kintrae does not collect government ID for this check by default.")}
          </p>
          <Button type="submit">{t("Post update")}</Button>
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
              <p className={styles.multiline}>{reply.body}</p>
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
          <label className={styles.checkbox}>
            <input name="ageConfirmation" type="checkbox" value="yes" required />
            {t("I confirm I am at least 18 and will not post for someone under 18.")}
          </label>
          <p className={styles.hint}>
            {t("Kintrae does not collect government ID for this check by default.")}
          </p>
          <Button type="submit">{t("Post reply")}</Button>
        </Form>
      ) : null}
    </section>
  );
}
