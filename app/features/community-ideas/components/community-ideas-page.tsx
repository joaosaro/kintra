import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import {
  communityIdeaStatuses,
  type CommunityIdeaFilters,
  type CommunityIdeaSummary,
} from "~/lib/community-ideas/types";
import { getCommunityIdeaStatusLabel } from "~/lib/community-ideas/validation";
import { getCommunityIdeaTypeLabel } from "~/lib/community-ideas/validation";
import { categories } from "~/lib/organizations/fixtures";
import { organizationTypes } from "~/lib/organizations/types";

import { CommunityIdeaCard } from "./community-idea-card";
import { CommunityIdeaStartCta } from "./community-idea-start-cta";
import * as styles from "./community-ideas.css";

import type en from "~/locales/en";

type TKey = keyof typeof en;

export function CommunityIdeasPage({
  filters,
  ideas,
}: {
  filters: CommunityIdeaFilters;
  ideas: CommunityIdeaSummary[];
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Community Ideas")}</p>
            <h1>{t("Start or join something new")}</h1>
            <p>{t("Find community ideas gathering people, skills, spaces, and momentum.")}</p>
          </div>
          <CommunityIdeaStartCta label={t("Start your own community")} />
        </header>

        <Form className={styles.filters} method="get">
          <input
            aria-label={t("Search community ideas")}
            defaultValue={filters.query}
            name="q"
            placeholder={t("Search by title, city, or need")}
          />
          <select aria-label={t("Category")} defaultValue={filters.category} name="category">
            <option value="all">{t("All categories")}</option>
            {categories.map((category) => (
              <option key={category.key} value={category.key}>
                {t(category.label)}
              </option>
            ))}
          </select>
          <select aria-label={t("Idea type")} defaultValue={filters.ideaType} name="type">
            <option value="all">{t("All types")}</option>
            {organizationTypes.map((ideaType) => (
              <option key={ideaType} value={ideaType}>
                {t(getCommunityIdeaTypeLabel(ideaType) as TKey)}
              </option>
            ))}
          </select>
          <select aria-label={t("Status")} defaultValue={filters.status} name="status">
            <option value="all">{t("All statuses")}</option>
            {communityIdeaStatuses
              .filter((status) => status !== "draft" && status !== "rejected")
              .map((status) => (
                <option key={status} value={status}>
                  {t(getCommunityIdeaStatusLabel(status) as TKey)}
                </option>
              ))}
          </select>
          <button className={styles.secondary} type="submit">
            {t("Filter")}
          </button>
        </Form>

        {ideas.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t("No community ideas found")}</h2>
            <p>{t("Try a broader search or start the first idea for this area.")}</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {ideas.map((idea) => (
              <CommunityIdeaCard idea={idea} key={idea.id} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
