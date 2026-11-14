import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button } from "~/components/ui/button";
import { communityIdeaParticipationTypes } from "~/lib/community-ideas/types";

import * as styles from "./community-idea-detail.css";
import { IdeaNeedCard } from "./idea-need-card";

import type { CommunityIdeaParticipationType } from "~/lib/community-ideas/types";

type Props = {
  needs: CommunityIdeaParticipationType[];
};

/**
 * Each need is a radio card. Picking one reveals the short confirm step through
 * CSS (`:has(:checked)`), so joining works before or without hydration.
 */
export function IdeaJoinForm({ needs }: Props) {
  const { t } = useTranslation();
  const otherWays = communityIdeaParticipationTypes.filter((type) => !needs.includes(type));

  return (
    <Form className={styles.joinForm} method="post">
      <input name="intent" type="hidden" value="join" />
      <fieldset className={styles.needsFieldset}>
        <legend className={styles.visuallyHidden}>{t("How can you participate?")}</legend>
        <div className={styles.needGrid}>
          {needs.map((need) => (
            <IdeaNeedCard key={need} need={need} selectable />
          ))}
        </div>
        {otherWays.length > 0 ? (
          <details className={styles.otherWays}>
            <summary>{t("Join another way")}</summary>
            <div className={styles.needGrid}>
              {otherWays.map((need) => (
                <IdeaNeedCard key={need} need={need} selectable />
              ))}
            </div>
          </details>
        ) : null}
      </fieldset>

      <div className={styles.confirmStep}>
        <div className={styles.field}>
          <label htmlFor="introNote">{t("Optional intro")}</label>
          <textarea
            id="introNote"
            name="introNote"
            maxLength={600}
            placeholder={t("Share what you can help with.")}
            rows={2}
          />
        </div>
        <label className={styles.check}>
          <input defaultChecked name="showToMembers" type="checkbox" value="yes" />
          <span>
            {t(
              "Show my name, photo, and intro to other people who joined, so we can connect. It is never shown publicly.",
            )}
          </span>
        </label>
        <label className={styles.check}>
          <input name="ageConfirmation" type="checkbox" value="yes" required />
          <span>
            {t("I confirm I am at least 18 and will not post for someone under 18.")}
            <span className={styles.finePrint}>
              {t("Kintrae does not collect government ID for this check by default.")}
            </span>
          </span>
        </label>
        <div className={styles.buttonRow}>
          <Button type="submit" variant="primary">
            {t("Join this idea")}
          </Button>
          <Button type="reset" variant="quiet">
            {t("Cancel")}
          </Button>
        </div>
      </div>
    </Form>
  );
}
