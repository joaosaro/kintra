import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";
import { instagramUrl } from "~/lib/seo";

import { introSteps } from "./about-content";
import * as styles from "./about-page.css";

export function WhatIsItTab() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.whatSection} aria-labelledby="about-what-title">
      <div className={styles.whatIntro}>
        <p className={styles.kicker}>{t("A public map for Lisbon metropolitan community life")}</p>
        <h2 className={styles.sectionTitle} id="about-what-title">
          {t("Find communities, understand them, and help keep the map useful.")}
        </h2>
        <p className={styles.visualText}>
          {t(
            "Kintrae gathers reviewed public records for associations, collectives, cooperatives, and other local communities so people can discover where to participate.",
          )}
        </p>
        <div className={styles.whatActions}>
          <ButtonLink
            trailingIcon={<Icon name="arrow-right" />}
            to={localizedPath("/")}
            variant="primary"
          >
            {t("Open the metropolitan map")}
          </ButtonLink>
          <ButtonLink
            leadingIcon={<Icon name="instagram" />}
            rel="noreferrer"
            target="_blank"
            to={instagramUrl}
            trailingIcon={<Icon name="external" />}
            variant="secondary"
          >
            {t("Follow us on Instagram")}
          </ButtonLink>
        </div>
      </div>
      <div className={styles.steps} aria-label={t("How it works")}>
        {introSteps.map((step, index) => (
          <article className={styles.step} key={step.title as string}>
            <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
            <Icon className={styles.stepIcon} name={step.icon} />
            <h3 className={styles.stepTitle}>{t(step.title)}</h3>
            <p className={styles.stepBody}>{t(step.body)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
