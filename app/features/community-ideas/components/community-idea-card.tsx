import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import {
  getCommunityIdeaParticipationLabel,
  getCommunityIdeaStatusLabel,
  getCommunityIdeaTypeLabel,
} from "~/lib/community-ideas/validation";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import { CommunityIdeaCategoryIllustration } from "./community-idea-category-illustration";
import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

export function CommunityIdeaCard({ idea }: { idea: CommunityIdeaSummary }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  const location = [idea.neighborhood, idea.city].filter(Boolean).join(", ");
  const category = getCategory(idea.category);

  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.cardMeta}>
          <span className={styles.pill}>{t(getCommunityIdeaStatusLabel(idea.status) as TKey)}</span>
          <span>{t(category.label)}</span>
          <span>{t(getCommunityIdeaTypeLabel(idea.ideaType) as TKey)}</span>
        </div>
        <CommunityIdeaCategoryIllustration category={idea.category} />
      </div>
      <div>
        <h2>{idea.title}</h2>
        <p>{idea.summary}</p>
      </div>
      <div className={styles.needs} aria-label={t("What this idea needs")}>
        {idea.participationNeeds.map((need) => (
          <span className={styles.pill} key={need}>
            {t(getCommunityIdeaParticipationLabel(need) as TKey)}
          </span>
        ))}
      </div>
      <div className={styles.actions}>
        <ButtonLink to={localizedPath(`/ideas/${idea.slug}`)}>{t("View idea")}</ButtonLink>
        <span className={styles.cardMeta}>
          {t("{{count}} joined", { count: idea.memberCount })}
          {location ? ` / ${location}` : ""}
          {" / "}
          {t("Updated")}{" "}
          {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
            new Date(idea.updatedAt),
          )}
        </span>
      </div>
    </article>
  );
}
