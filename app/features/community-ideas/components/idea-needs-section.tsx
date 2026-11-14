import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-idea-detail.css";
import { IdeaJoinForm } from "./idea-join-form";
import { IdeaJoinedRow } from "./idea-joined-row";
import { IdeaMembershipStatus } from "./idea-membership-status";
import { IdeaNeedCard } from "./idea-need-card";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";

type Props = {
  idea: CommunityIdeaDetail;
  isAuthenticated: boolean;
  isOwner: boolean;
};

export function IdeaNeedsSection({ idea, isAuthenticated, isOwner }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const membership = isOwner ? null : idea.viewerMembership;
  const canJoin = isAuthenticated && !isOwner && !membership;
  // Someone may have joined in a way the idea did not list as a need.
  const staticNeeds =
    membership && !idea.participationNeeds.includes(membership.participationType)
      ? [...idea.participationNeeds, membership.participationType]
      : idea.participationNeeds;

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t("What this idea needs")}</h2>
      {canJoin ? (
        <>
          <p className={`${styles.sectionHint} ${styles.pickHint}`}>
            {t("Choose how you can help to join.")}
          </p>
          <IdeaJoinForm needs={idea.participationNeeds} />
        </>
      ) : (
        <>
          {isOwner ? <p className={styles.sectionHint}>{t("You are the organizer")}</p> : null}
          <div className={styles.needGrid}>
            {staticNeeds.map((need) => (
              <IdeaNeedCard
                current={membership?.participationType === need}
                key={need}
                need={need}
              />
            ))}
          </div>
        </>
      )}

      {membership ? <IdeaMembershipStatus membership={membership} /> : null}

      {!isAuthenticated ? (
        <div className={styles.membership}>
          <p>{t("Sign in to join, offer help, or interact with this idea.")}</p>
          <ButtonLink to={localizedPath(`/login?next=/ideas/${idea.slug}`)} variant="primary">
            {t("Sign in to join")}
          </ButtonLink>
        </div>
      ) : null}

      <IdeaJoinedRow
        idea={idea}
        isAuthenticated={isAuthenticated}
        isParticipant={isOwner || Boolean(membership)}
      />
    </section>
  );
}
