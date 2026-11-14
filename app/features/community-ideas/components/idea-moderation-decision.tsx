import { useTranslation } from "react-i18next";

import * as styles from "./community-idea-detail.css";

import type { CommunityIdeaModerationDecision } from "~/lib/community-ideas/types";

type Props = {
  decision: CommunityIdeaModerationDecision;
};

export function IdeaModerationDecision({ decision }: Props) {
  const { t } = useTranslation();

  return (
    <section className={styles.moderation}>
      <h2>{t("Moderation decision")}</h2>
      <p>{decision.outcomeSummary}</p>
      <p>
        <strong>{t("Factual basis")}:</strong> {decision.factualBasis}
      </p>
      <p>
        <strong>{t("Policy or legal ground")}:</strong> {decision.policyOrLegalGround}
      </p>
      {decision.restrictionScope ? (
        <p>
          <strong>{t("Restriction scope")}:</strong> {decision.restrictionScope}
        </p>
      ) : null}
      {decision.restrictionDuration ? (
        <p>
          <strong>{t("Restriction duration")}:</strong> {decision.restrictionDuration}
        </p>
      ) : null}
      <p>
        <strong>{t("Automation")}</strong>: {decision.automationUsed ? t("Used") : t("Not used")}
      </p>
      {decision.redressInformation ? (
        <p>
          <strong>{t("Redress information")}:</strong> {decision.redressInformation}
        </p>
      ) : null}
    </section>
  );
}
