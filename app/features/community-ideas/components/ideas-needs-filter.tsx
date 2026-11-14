import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { communityIdeaParticipationTypes } from "~/lib/community-ideas/types";
import { getCommunityIdeaParticipationLabel } from "~/lib/community-ideas/validation";

import { ideaNeedPresentation } from "../idea-needs";
import * as styles from "./ideas-list.css";

import type { CommunityIdeaParticipationType } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  need: CommunityIdeaParticipationType | "all";
  onNeedChange: (need: CommunityIdeaParticipationType | "all") => void;
};

/** Filters ideas by what they need, phrased as what the visitor can offer. */
export function IdeasNeedsFilter({ need, onNeedChange }: Props) {
  const { t } = useTranslation();

  return (
    <fieldset className={styles.needsFilter}>
      <legend className={styles.needsLegend}>{t("I can")}</legend>
      {communityIdeaParticipationTypes.map((type) => (
        <button
          aria-pressed={need === type}
          className={styles.needOption}
          key={type}
          onClick={() => onNeedChange(need === type ? "all" : type)}
          type="button"
        >
          <Icon name={ideaNeedPresentation[type].icon} />
          {t(getCommunityIdeaParticipationLabel(type) as TKey)}
        </button>
      ))}
    </fieldset>
  );
}
