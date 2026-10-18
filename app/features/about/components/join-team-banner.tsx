import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about-page.css";

type JoinTeamBannerProps = {
  /** "band" is a full-width, high-contrast strip for the end of the home page. */
  variant?: "card" | "band";
};

export function JoinTeamBanner({ variant = "card" }: JoinTeamBannerProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const formPath = `${localizedPath("/about")}?tab=join#join-team-form`;
  const body = t(
    "Bring product, design, engineering, content, curation, or community knowledge into the project.",
  );

  if (variant === "band") {
    return (
      <section className={styles.joinBand} aria-labelledby="join-band-title">
        <div className={styles.joinBandInner}>
          <div className={styles.joinBandCopy}>
            <p className={styles.joinBandKicker}>{t("Help build Kintrae")}</p>
            <h2 className={styles.joinBandTitle} id="join-band-title">
              {t("Want to join the team?")}
            </h2>
            <p className={styles.joinBandText}>{body}</p>
            <ButtonLink
              className={styles.joinBandAction}
              to={formPath}
              variant="secondary"
              trailingIcon={<Icon name="arrow-right" />}
            >
              {t("Count me in")}
            </ButtonLink>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.joinBanner} aria-labelledby="about-join-banner-title">
      <div className={styles.joinBannerCopy}>
        <p className={styles.kicker}>{t("Help build Kintrae")}</p>
        <h2 className={styles.joinBannerTitle} id="about-join-banner-title">
          {t("Want to join the team?")}
        </h2>
        <p className={styles.joinBannerText}>{body}</p>
        <ButtonLink to={formPath} variant="primary" trailingIcon={<Icon name="arrow-right" />}>
          {t("Go to the form")}
        </ButtonLink>
      </div>
      <div className={styles.joinBannerIllustration} aria-hidden="true">
        <div className={styles.joinBannerMap}>
          <span className={styles.joinBannerRoute} />
          <span className={styles.joinBannerNodeOne} />
          <span className={styles.joinBannerNodeTwo} />
          <span className={styles.joinBannerNodeThree} />
        </div>
        <div className={styles.joinBannerPeople}>
          <span className={styles.joinBannerPersonOne} />
          <span className={styles.joinBannerPersonTwo} />
          <span className={styles.joinBannerPersonThree} />
        </div>
      </div>
    </section>
  );
}
