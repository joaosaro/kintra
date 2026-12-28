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
      <p data-replay="mask">{decision.outcomeSummary}</p>
      <p>
        <strong>{t("Factual basis")}:</strong>{" "}
        <span data-replay="mask">{decision.factualBasis}</span>
      </p>
      <p>
        <strong>{t("Policy or legal ground")}:</strong>{" "}
        <span data-replay="mask">{decision.policyOrLegalGround}</span>
      </p>
      {decision.restrictionScope ? (
        <p>
          <strong>{t("Restriction scope")}:</strong>{" "}
          <span data-replay="mask">{decision.restrictionScope}</span>
        </p>
      ) : null}
      {decision.restrictionDuration ? (
        <p>
          <strong>{t("Restriction duration")}:</strong>{" "}
          <span data-replay="mask">{decision.restrictionDuration}</span>
        </p>
      ) : null}
      <p>
        <strong>{t("Automation")}</strong>: {decision.automationUsed ? t("Used") : t("Not used")}
      </p>
      {decision.redressInformation ? (
        <p>
          <strong>{t("Redress information")}:</strong>{" "}
          <span data-replay="mask">{decision.redressInformation}</span>
        </p>
      ) : null}
    </section>
  );
}
