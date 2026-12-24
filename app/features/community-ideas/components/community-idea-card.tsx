import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useCategories } from "~/lib/categories/use-categories";
import {
  getCommunityIdeaParticipationLabel,
  isCommunityIdeaPublic,
} from "~/lib/community-ideas/validation";
import { useLocalizedPath } from "~/lib/i18n-react";

import { ideaNeedPresentation } from "../idea-needs";
import { getIdeaStageLabel } from "../idea-stage";
import * as styles from "./community-idea-card.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  idea: CommunityIdeaSummary;
};

const maxNeeds = 3;

export function CommunityIdeaCard({ idea }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const category = useCategories().get(idea.category);
  const place = [idea.neighborhood, idea.city].filter(Boolean).join(", ");
  const needs = idea.participationNeeds.slice(0, maxNeeds);
  const moreNeeds = idea.participationNeeds.length - needs.length;

  return (
    <article
      className={styles.card}
      data-replay={isCommunityIdeaPublic(idea.status) ? undefined : "mask"}
    >
      <div className={styles.top}>
        <div className={styles.body}>
          <div className={styles.meta}>
            <span className={styles.stagePill}>{t(getIdeaStageLabel(idea))}</span>
            <span className={styles.place}>
              <Icon name="map-pin" />
              {place || t("Lisbon Metropolitan Area")}
            </span>
          </div>
          <h2 className={styles.title}>
            <Link className={styles.link} to={localizedPath("/ideas/" + idea.slug)}>
              {idea.title}
            </Link>
          </h2>
          <p className={styles.summary}>{idea.summary}</p>
        </div>
        <CategoryMark category={category} />
      </div>

      {needs.length > 0 ? (
        <ul aria-label={t("What this idea needs")} className={styles.needs}>
          <li aria-hidden="true" className={styles.needsLabel}>
            {t("Needs")}
          </li>
          {needs.map((need) => (
            <li className={styles.need} key={need}>
              <Icon name={ideaNeedPresentation[need].icon} />
              {t(getCommunityIdeaParticipationLabel(need) as TKey)}
            </li>
          ))}
          {moreNeeds > 0 ? <li className={styles.needMore}>+{moreNeeds}</li> : null}
        </ul>
      ) : null}

      <div className={styles.footer}>
        {idea.memberCount === 0 ? (
          <span className={styles.beFirst}>{t("Be the first to join")}</span>
        ) : (
          <span className={styles.joined}>
            <Icon name="people" />
            {t(idea.memberCount === 1 ? "{{count}} person joined" : "{{count}} joined", {
              count: idea.memberCount,
            })}
          </span>
        )}
        {idea.creatorDisplayName ? (
          <span data-replay="mask">{t("By {{name}}", { name: idea.creatorDisplayName })}</span>
        ) : null}
      </div>
    </article>
  );
}
