import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./about-page.css";

export function JoinTeamBanner() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.joinBanner} aria-labelledby="about-join-banner-title">
      <div className={styles.joinBannerCopy}>
        <p className={styles.kicker}>{t("Help build Kintrae")}</p>
        <h2 className={styles.joinBannerTitle} id="about-join-banner-title">
          {t("Want to join the team?")}
        </h2>
        <p className={styles.joinBannerText}>
          {t(
            "Bring product, design, engineering, content, curation, or community knowledge into the project.",
          )}
        </p>
        <ButtonLink
          to={`${localizedPath("/about")}?tab=join#join-team-form`}
          variant="primary"
          trailingIcon={<Icon name="arrow-right" />}
        >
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
