import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { PrimaryJourneyNav } from "~/components/primary-journey-nav";

import * as styles from "./discovery-intro.css";

type DiscoveryIntroProps = {
  isInitiativeMode: boolean;
  spacesHeading: string;
};

export function DiscoveryIntro({ isInitiativeMode, spacesHeading }: DiscoveryIntroProps) {
  const { t } = useTranslation();
  const trustCopy = isInitiativeMode
    ? t("Reviewed public records show how each initiative works and how to participate.")
    : t(
        "Kintrae uses reviewed public records so you can check where each community is and how to participate.",
      );

  return (
    <section className={styles.intro} aria-labelledby="discovery-intro-title">
      <PrimaryJourneyNav active="communities" />
      <div className={styles.headingCopy}>
        <h1 id="discovery-intro-title">
          {isInitiativeMode ? t("Active initiatives near you") : spacesHeading}
        </h1>
        <p className={styles.trustLine}>
          <Icon name="target" />
          {trustCopy}
        </p>
      </div>
    </section>
  );
}
