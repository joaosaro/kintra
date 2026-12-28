import { useTranslation } from "react-i18next";

import { buildIdeaTimeline } from "../idea-timeline";
import * as styles from "./community-idea-detail.css";
import { IdeaTimelineComposer } from "./idea-timeline-composer";
import { IdeaTimelineEntryMeta } from "./idea-timeline-entry-meta";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";

type Props = {
  canPostUpdate: boolean;
  canReply: boolean;
  idea: CommunityIdeaDetail;
};

/** One timeline: organizer updates, each with the replies that followed it. */
export function IdeaTimeline({ canPostUpdate, canReply, idea }: Props) {
  const { t } = useTranslation();
  const threads = buildIdeaTimeline(idea.updates, idea.replies);
  const canPost = canPostUpdate || canReply;
  // Replies show under the newest update, so the reply box lives there too.
  // With nothing posted yet, people who joined start the conversation at the top.
  const topComposer = canPostUpdate ? "update" : canReply && threads.length === 0 ? "reply" : null;

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t("Updates")}</h2>
      {topComposer ? <IdeaTimelineComposer kind={topComposer} /> : null}

      {threads.length === 0 ? (
        <p className={styles.emptyTimeline}>
          {canPostUpdate
            ? t("Nothing here yet. Post a first update so people know what happens next.")
            : canReply
              ? t("Nothing here yet. Ask a question or say how you can help.")
              : t("Nothing here yet. Join this idea to follow along and reply.")}
        </p>
      ) : (
        <ol className={styles.timeline}>
          {threads.map((thread, index) => (
            <li className={styles.thread} key={thread.update?.id ?? "before-first-update"}>
              {thread.update ? (
                <article className={styles.update}>
                  <IdeaTimelineEntryMeta
                    authorDisplayName={thread.update.authorDisplayName}
                    createdAt={thread.update.createdAt}
                    isOrganizerUpdate
                  />
                  <p className={styles.entryBody}>{thread.update.body}</p>
                </article>
              ) : null}
              {thread.replies.length > 0 ? (
                <ol className={styles.replies}>
                  {thread.replies.map((reply) => (
                    <li key={reply.id}>
                      <IdeaTimelineEntryMeta
                        authorDisplayName={reply.authorDisplayName}
                        createdAt={reply.createdAt}
                      />
                      <p className={styles.entryBody} data-replay="mask">
                        {reply.body}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : null}
              {index === 0 && canReply ? (
                <details className={styles.replyBox}>
                  <summary>{t("Reply")}</summary>
                  <IdeaTimelineComposer kind="reply" />
                </details>
              ) : null}
            </li>
          ))}
        </ol>
      )}
      {threads.length > 0 && !canPost ? (
        <p className={styles.replyHint}>{t("Join this idea to reply.")}</p>
      ) : null}
    </section>
  );
}
