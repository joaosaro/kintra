import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { getCommunityIdeaParticipationLabel } from "~/lib/community-ideas/validation";

import { ideaNeedPresentation } from "../idea-needs";
import * as styles from "./community-idea-detail.css";

import type { CommunityIdeaParticipationType } from "~/lib/community-ideas/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

type Props = {
  /** Marks the need the viewer already joined with. */
  current?: boolean;
  need: CommunityIdeaParticipationType;
  /** Renders the card as a radio option of the join form. */
  selectable?: boolean;
};

export function IdeaNeedCard({ current = false, need, selectable = false }: Props) {
  const { t } = useTranslation();
  const { description, icon } = ideaNeedPresentation[need];
  const content = (
    <>
      <span className={styles.needIcon}>
        <Icon name={icon} />
      </span>
      <span>
        <span className={styles.needLabel}>
          {t(getCommunityIdeaParticipationLabel(need) as TKey)}
          {current ? <span className={styles.youTag}>{t("You")}</span> : null}
        </span>
        <span className={styles.needDescription}>{t(description)}</span>
      </span>
    </>
  );

  if (selectable) {
    return (
      <label className={styles.needCardSelectable}>
        <input className={styles.needRadio} name="participationType" type="radio" value={need} />
        {content}
      </label>
    );
  }

  return <div className={current ? styles.needCardCurrent : styles.needCard}>{content}</div>;
}
