import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { PrimaryJourneyNav } from "~/components/primary-journey-nav";
import { Button, ButtonLink } from "~/components/ui/button";
import { getAboutTabPath } from "~/features/about/about-tabs";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./discovery-intro.css";

type DiscoveryIntroProps = {
  isInitiativeMode: boolean;
  onOpenGuide?: () => void;
  spacesHeading: string;
};

export function DiscoveryIntro({
  isInitiativeMode,
  onOpenGuide,
  spacesHeading,
}: DiscoveryIntroProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const trustCopy = isInitiativeMode
    ? t("Reviewed public records show how each community works and how to participate.")
    : t(
        "Kintrae uses reviewed public records so you can check where each community is and how to participate.",
      );

  return (
    <section className={styles.intro} aria-labelledby="discovery-intro-title">
      <div className={styles.introTopRow}>
        <PrimaryJourneyNav active="communities" />
        <div className={styles.introActions}>
          {onOpenGuide ? (
            <Button
              leadingIcon={<Icon name="spark" />}
              onClick={onOpenGuide}
              size="sm"
              variant="quiet"
            >
              {t("How it works")}
            </Button>
          ) : null}
          <ButtonLink
            leadingIcon={<Icon name="users" />}
            size="sm"
            to={localizedPath(getAboutTabPath("join"))}
            variant="quiet"
          >
            {t("Help build Kintrae")}
          </ButtonLink>
        </div>
      </div>
      <div className={styles.headingCopy}>
        <h1 id="discovery-intro-title">
          {isInitiativeMode ? t("Active communities near you") : spacesHeading}
        </h1>
        <p className={styles.trustLine}>
          <Icon name="target" />
          {trustCopy}
        </p>
      </div>
    </section>
  );
}
