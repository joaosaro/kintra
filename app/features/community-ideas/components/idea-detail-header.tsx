import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import {
  getCommunityIdeaStatusLabel,
  getCommunityIdeaTypeLabel,
  isCommunityIdeaPublic,
} from "~/lib/community-ideas/validation";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./community-idea-detail.css";
import { IdeaOwnerMenu } from "./idea-owner-menu";

import type { CommunityIdeaDetail } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  canDelete: boolean;
  canEdit: boolean;
  idea: CommunityIdeaDetail;
};

export function IdeaDetailHeader({ canDelete, canEdit, idea }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const place = [idea.neighborhood, idea.city].filter(Boolean).join(", ");

  return (
    <header>
      <div className={styles.topBar}>
        <Link className={styles.backLink} to={localizedPath("/ideas")}>
          <Icon name="arrow-left" />
          {t("Back to ideas")}
        </Link>
        {canEdit || canDelete ? (
          <IdeaOwnerMenu canDelete={canDelete} canEdit={canEdit} slug={idea.slug} />
        ) : null}
      </div>
      <h1
        className={styles.title}
        data-replay={isCommunityIdeaPublic(idea.status) ? undefined : "mask"}
      >
        {idea.title}
      </h1>
      <p
        className={styles.summary}
        data-replay={isCommunityIdeaPublic(idea.status) ? undefined : "mask"}
      >
        {idea.summary}
      </p>
      <div className={styles.meta}>
        {idea.status !== "open" ? (
          <span className={styles.statusPill}>
            {t(getCommunityIdeaStatusLabel(idea.status) as TKey)}
          </span>
        ) : null}
        {place ? (
          <span className={styles.metaItem}>
            <Icon name="map-pin" />
            {place}
          </span>
        ) : null}
        <span className={styles.metaItem}>
          {t(getCommunityIdeaTypeLabel(idea.ideaType) as TKey)}
        </span>
        {idea.creatorDisplayName ? (
          <span className={styles.metaItem} data-replay="mask">
            {t("Started by {{name}}", { name: idea.creatorDisplayName })}
          </span>
        ) : null}
      </div>
    </header>
  );
}
