import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button, ButtonLink } from "~/components/ui/button";
import {
  communityIdeaMemberVisibilities,
  communityIdeaParticipationTypes,
} from "~/lib/community-ideas/types";
import { getCommunityIdeaParticipationLabel } from "~/lib/community-ideas/validation";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

export function JoinIdeaPanel({
  idea,
  isAuthenticated,
  isOwner,
}: {
  idea: CommunityIdeaDetail;
  isAuthenticated: boolean;
  isOwner: boolean;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  if (!isAuthenticated) {
    return (
      <section className={styles.panel}>
        <h2>{t("Join this idea")}</h2>
        <p>{t("Sign in to join, offer help, or interact with this idea.")}</p>
        <ButtonLink variant="primary" to={localizedPath(`/login?next=/ideas/${idea.slug}`)}>
          {t("Sign in")}
        </ButtonLink>
      </section>
    );
  }

  if (isOwner) {
    return (
      <section className={styles.panel}>
        <h2>{t("You are the organizer")}</h2>
        <p>
          {t("Participation")}: {t("Organize")}
        </p>
      </section>
    );
  }

  if (idea.viewerMembership) {
    return (
      <section className={styles.panel}>
        <h2>{t("You joined this idea")}</h2>
        <p>
          {t("Participation")}:{" "}
          {t(getCommunityIdeaParticipationLabel(idea.viewerMembership.participationType) as TKey)}
        </p>
        <Form method="post">
          <input type="hidden" name="intent" value="leave" />
          <Button type="submit">{t("Leave idea")}</Button>
        </Form>
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <h2>{t("Join this idea")}</h2>
      <Form className={styles.stack} method="post">
        <input type="hidden" name="intent" value="join" />
        <div className={styles.field}>
          <label htmlFor="participationType">{t("How can you participate?")}</label>
          <select id="participationType" name="participationType">
            {communityIdeaParticipationTypes.map((type) => (
              <option key={type} value={type}>
                {t(getCommunityIdeaParticipationLabel(type) as TKey)}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="visibility">{t("Visibility")}</label>
          <select id="visibility" name="visibility">
            {communityIdeaMemberVisibilities.map((visibility) => (
              <option key={visibility} value={visibility}>
                {t(visibility === "public" ? "Public" : "Members only")}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="introNote">{t("Optional intro")}</label>
          <textarea
            id="introNote"
            name="introNote"
            maxLength={600}
            placeholder={t("Share what you can help with.")}
          />
        </div>
        <label className={styles.checkbox}>
          <input name="ageConfirmation" type="checkbox" value="yes" required />
          {t("I confirm I am at least 18 and will not post for someone under 18.")}
        </label>
        <p className={styles.hint}>
          {t("Kintrae does not collect government ID for this check by default.")}
        </p>
        <Button type="submit" variant="primary">
          {t("Join this idea")}
        </Button>
      </Form>
    </section>
  );
}
