import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import {
  getCommunityIdeaParticipationLabel,
  getCommunityIdeaStatusLabel,
  getCommunityIdeaTypeLabel,
} from "~/lib/community-ideas/validation";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-ideas.css";
import { IdeaInteractionPanel } from "./idea-interaction-panel";
import { JoinIdeaPanel } from "./join-idea-panel";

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
  const localizedPath = useLocalizedPath();
  const location = [idea.neighborhood, idea.city].filter(Boolean).join(", ");
  const isOwner = userId === idea.createdBy;
  const canEdit =
    privilegedAccess || (isOwner && !["closed", "launched", "rejected"].includes(idea.status));
  const canReply = Boolean(idea.viewerMembership || isOwner);

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Community Ideas")}</p>
            <h1>{idea.title}</h1>
            <p className={styles.multiline}>{idea.summary}</p>
          </div>
          <div className={styles.actions}>
            <ButtonLink to={localizedPath("/ideas")}>{t("Back to ideas")}</ButtonLink>
            {canEdit ? (
              <ButtonLink variant="primary" to={localizedPath(`/ideas/${idea.slug}/edit`)}>
                {t("Edit idea")}
              </ButtonLink>
            ) : null}
            {isOwner ? (
              <Form
                method="post"
                onSubmit={(event) => {
                  if (!window.confirm(t("Delete this idea? This cannot be undone."))) {
                    event.preventDefault();
                  }
                }}
              >
                <input name="intent" type="hidden" value="delete" />
                <Button type="submit" variant="danger">
                  {t("Delete idea")}
                </Button>
              </Form>
            ) : null}
          </div>
        </header>

        {postingError ? <p className={styles.dangerNotice}>{t(postingError as TKey)}</p> : null}

        <div className={styles.detailLayout}>
          <div>
            <section className={styles.section}>
              <div className={styles.cardMeta}>
                <span className={styles.pill}>
                  {t(getCommunityIdeaStatusLabel(idea.status) as TKey)}
                </span>
                <span>{t(getCommunityIdeaTypeLabel(idea.ideaType) as TKey)}</span>
                <span>{location}</span>
                <span>{t("{{count}} joined", { count: idea.memberCount })}</span>
              </div>
              <p className={styles.multiline}>{idea.description}</p>
            </section>

            {idea.moderationDecision && (isOwner || privilegedAccess) ? (
              <section className={styles.section}>
                <h2>{t("Moderation decision")}</h2>
                <p className={styles.multiline}>{idea.moderationDecision.outcomeSummary}</p>
                <p className={styles.multiline}>
                  <strong>{t("Factual basis")}:</strong> {idea.moderationDecision.factualBasis}
                </p>
                <p>
                  <strong>{t("Policy or legal ground")}:</strong>{" "}
                  {idea.moderationDecision.policyOrLegalGround}
                </p>
                {idea.moderationDecision.restrictionScope ? (
                  <p>
                    <strong>{t("Restriction scope")}:</strong>{" "}
                    {idea.moderationDecision.restrictionScope}
                  </p>
                ) : null}
                {idea.moderationDecision.restrictionDuration ? (
                  <p>
                    <strong>{t("Restriction duration")}:</strong>{" "}
                    {idea.moderationDecision.restrictionDuration}
                  </p>
                ) : null}
                <p>
                  <strong>{t("Automation")}</strong>:{" "}
                  {idea.moderationDecision.automationUsed ? t("Used") : t("Not used")}
                </p>
                {idea.moderationDecision.redressInformation ? (
                  <p className={styles.multiline}>
                    <strong>{t("Redress information")}:</strong>{" "}
                    {idea.moderationDecision.redressInformation}
                  </p>
                ) : null}
              </section>
            ) : null}

            <section className={styles.section}>
              <h2>{t("What this idea needs")}</h2>
              <div className={styles.needs}>
                {idea.participationNeeds.map((need) => (
                  <span className={styles.pill} key={need}>
                    {t(getCommunityIdeaParticipationLabel(need) as TKey)}
                  </span>
                ))}
              </div>
            </section>

            <IdeaInteractionPanel canPostUpdate={isOwner} canReply={canReply} idea={idea} />
          </div>

          <aside className={styles.sidePanel}>
            <JoinIdeaPanel idea={idea} isAuthenticated={isAuthenticated} isOwner={isOwner} />
            <section className={styles.panel}>
              <h2>{t("Joined members")}</h2>
              {idea.memberCount === 0 ? (
                <p>{t("No one has joined yet.")}</p>
              ) : (
                <div className={styles.stack}>
                  {idea.members.map((member) => (
                    <article className={styles.memberRow} key={member.id}>
                      <span className={styles.memberAvatar} aria-hidden="true">
                        {member.avatarUrl ? (
                          <img src={member.avatarUrl} alt="" referrerPolicy="no-referrer" />
                        ) : (
                          member.displayName.slice(0, 1).toUpperCase()
                        )}
                      </span>
                      <div className={styles.timelineItem}>
                        <strong>{member.displayName}</strong>
                        <p>
                          {t(getCommunityIdeaParticipationLabel(member.participationType) as TKey)}
                        </p>
                        {member.introNote ? (
                          <p className={styles.multiline}>{member.introNote}</p>
                        ) : null}
                      </div>
                    </article>
                  ))}
                  {idea.hiddenMemberCount > 0 ? (
                    <div className={styles.hiddenMembers}>
                      <span className={styles.hiddenAvatars} aria-hidden="true">
                        {Array.from({ length: Math.min(idea.hiddenMemberCount, 5) }, (_, index) => (
                          <span key={index} />
                        ))}
                      </span>
                      <p className={styles.hint}>
                        {!isAuthenticated
                          ? t("Sign in and join to see who is here.")
                          : idea.viewerMembership || isOwner
                            ? t(
                                idea.hiddenMemberCount === 1
                                  ? "{{count}} person joined privately."
                                  : "{{count}} people joined privately.",
                                { count: idea.hiddenMemberCount },
                              )
                            : t("Join to see who is here.")}
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
