import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";

export function IdeaReviewQueue({ ideas }: { ideas: CommunityIdeaSummary[] }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Idea review")}</p>
            <h1>{t("Review community ideas")}</h1>
            <p>{t("Approve ideas that fit Kintrae's participation and safety boundaries.")}</p>
          </div>
        </header>

        {ideas.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t("No ideas waiting for review")}</h2>
            <p>{t("New community ideas will appear here before they become public.")}</p>
          </div>
        ) : (
          <div className={styles.stack}>
            {ideas.map((idea) => (
              <article className={styles.card} key={idea.id}>
                <div>
                  <h2>{idea.title}</h2>
                  <p>{idea.summary}</p>
                </div>
                <div className={styles.actions}>
                  <ButtonLink to={localizedPath(`/ideas/${idea.slug}`)}>
                    {t("View idea")}
                  </ButtonLink>
                  <Form method="post">
                    <input type="hidden" name="ideaId" value={idea.id} />
                    <Button name="intent" value="approve" type="submit" variant="primary">
                      {t("Approve")}
                    </Button>
                  </Form>
                  <Form method="post">
                    <input type="hidden" name="ideaId" value={idea.id} />
                    <Button name="intent" value="reject" type="submit">
                      {t("Reject")}
                    </Button>
                  </Form>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
