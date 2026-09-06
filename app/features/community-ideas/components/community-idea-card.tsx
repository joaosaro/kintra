import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";

import { CommunityIdeaCategoryIllustration } from "./community-idea-category-illustration";
import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";

type Props = {
  idea: CommunityIdeaSummary;
  isSelected?: boolean;
  onMapSelect?: (slug: string) => void;
};

function getStage(idea: CommunityIdeaSummary) {
  if (idea.status === "launched" || idea.status === "closed") {
    return "Completed" as const;
  }

  if (idea.updateCount > 0 || idea.memberCount >= 5) {
    return "Active" as const;
  }

  if (idea.memberCount > 0) {
    return "Gathering interest" as const;
  }

  return "New" as const;
}

export function CommunityIdeaCard({ idea, isSelected = false, onMapSelect }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  const location = [idea.neighborhood, idea.city].filter(Boolean).join(", ");

  return (
    <article className={[styles.card, isSelected ? styles.cardSelected : ""].join(" ")}>
      <div className={styles.cardTop}>
        <div className={styles.cardMeta}>
          <span className={styles.stagePill}>{t(getStage(idea))}</span>
          <span className={styles.locationMeta}>
            <Icon name="map-pin" />
            {location || t("Lisbon Metropolitan Area")}
          </span>
        </div>
        <CommunityIdeaCategoryIllustration category={idea.category} />
      </div>
      <div>
        <h2>{idea.title}</h2>
        <p>{idea.summary}</p>
      </div>
      <div className={styles.ideaSignals}>
        <strong>
          <Icon name="users" />
          {t(idea.memberCount === 1 ? "{{count}} supporter" : "{{count}} supporters", {
            count: idea.memberCount,
          })}
        </strong>
        <span>{t("By {{name}}", { name: idea.creatorDisplayName })}</span>
      </div>
      <div className={styles.actions}>
        <ButtonLink to={localizedPath("/ideas/" + idea.slug)} variant="primary">
          {t("Open idea")}
        </ButtonLink>
        {onMapSelect ? (
          <Button
            leadingIcon={<Icon name="map-pin" />}
            onClick={() => onMapSelect(idea.slug)}
            size="sm"
            type="button"
            variant="quiet"
          >
            {t("Locate")}
          </Button>
        ) : null}
        <span className={styles.updatedMeta}>
          {t("Updated")}{" "}
          {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
            new Date(idea.updatedAt),
          )}
        </span>
      </div>
    </article>
  );
}
