import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

import { CommunityIdeaCard } from "./community-idea-card";
import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";

export function MyCommunityIdeasPage({
  joined,
  owned,
}: {
  joined: CommunityIdeaSummary[];
  owned: CommunityIdeaSummary[];
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Community Ideas")}</p>
            <h1>{t("My ideas")}</h1>
            <p>{t("Track ideas you started and ideas you joined.")}</p>
          </div>
          <Link className={styles.primary} to={localizedPath("/ideas/new")}>
            {t("Start a community idea")}
          </Link>
        </header>

        <section className={styles.section}>
          <h2>{t("Started by you")}</h2>
          {owned.length === 0 ? (
            <p>{t("You have not started any community ideas yet.")}</p>
          ) : (
            <div className={styles.grid}>
              {owned.map((idea) => (
                <CommunityIdeaCard idea={idea} key={idea.id} />
              ))}
            </div>
          )}
        </section>

        <section className={styles.section}>
          <h2>{t("Joined by you")}</h2>
          {joined.length === 0 ? (
            <p>{t("You have not joined any community ideas yet.")}</p>
          ) : (
            <div className={styles.grid}>
              {joined.map((idea) => (
                <CommunityIdeaCard idea={idea} key={idea.id} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
