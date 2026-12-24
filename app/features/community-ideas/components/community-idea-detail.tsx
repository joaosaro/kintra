import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { isCommunityIdeaPublic } from "~/lib/community-ideas/validation";

import * as styles from "./community-idea-detail.css";
import * as pageStyles from "./community-ideas.css";
import { IdeaDetailHeader } from "./idea-detail-header";
import { IdeaModerationDecision } from "./idea-moderation-decision";
import { IdeaNeedsSection } from "./idea-needs-section";
import { IdeaTimeline } from "./idea-timeline";

import type { CommunityIdeaDetail as CommunityIdeaDetailType } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  idea: CommunityIdeaDetailType;
  isAuthenticated: boolean;
  postingError: string | null;
  privilegedAccess: boolean;
  userId: string | null;
};

export function CommunityIdeaDetail({
  idea,
  isAuthenticated,
  postingError,
  privilegedAccess,
  userId,
}: Props) {
  const { t } = useTranslation();
  const isOwner = userId === idea.createdBy;
  const canEdit =
    privilegedAccess || (isOwner && !["closed", "launched", "rejected"].includes(idea.status));
  const canReply = Boolean(idea.viewerMembership || isOwner);

  return (
    <div className={pageStyles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <IdeaDetailHeader canDelete={isOwner} canEdit={canEdit} idea={idea} />

        {postingError ? <p className={styles.dangerNotice}>{t(postingError as TKey)}</p> : null}

        {idea.moderationDecision && (isOwner || privilegedAccess) ? (
          <IdeaModerationDecision decision={idea.moderationDecision} />
        ) : null}

        <IdeaNeedsSection idea={idea} isAuthenticated={isAuthenticated} isOwner={isOwner} />

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{t("About this idea")}</h2>
          <p
            className={styles.description}
            data-replay={isCommunityIdeaPublic(idea.status) ? undefined : "mask"}
          >
            {idea.description}
          </p>
        </section>

        <IdeaTimeline canPostUpdate={isOwner} canReply={canReply} idea={idea} />
      </main>
    </div>
  );
}
