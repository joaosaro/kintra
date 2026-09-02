import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./discovery-intro.css";

type DiscoveryIntroProps = {
  isInitiativeMode: boolean;
  spacesHeading: string;
};

export function DiscoveryIntro({ isInitiativeMode, spacesHeading }: DiscoveryIntroProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <>
      <section className={styles.intro} aria-labelledby="discovery-intro-title">
        <div>
          <h1 id="discovery-intro-title">
            {isInitiativeMode
              ? t("Find initiatives by topic, area, and ways to participate")
              : spacesHeading}
          </h1>
          <p>
            {isInitiativeMode
              ? t(
                  "Initiatives may work across places, meet in changing venues, or serve a wider area.",
                )
              : t("Reviewed public records for associations, initiatives, and local spaces.")}
          </p>
        </div>
        <ButtonLink to={localizedPath("/about")} variant="secondary">
          {t("What is it?")}
        </ButtonLink>
      </section>
      <section className={styles.contributeCallout} aria-label={t("Help grow the map")}>
        <div className={styles.calloutMap} aria-hidden="true">
          <span className={styles.calloutPinOne} />
          <span className={styles.calloutPinTwo} />
          <span className={styles.calloutPinThree} />
          <span className={styles.calloutRoute} />
        </div>
        <div>
          <strong>{t("Know a missing community?")}</strong>
          <p>{t("Add it in a few minutes. No account required.")}</p>
        </div>
        <ButtonLink to={localizedPath("/submissions/new")} variant="primary">
          {t("Add a community")}
        </ButtonLink>
      </section>
    </>
  );
}
