import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./primary-journey-nav.css";

type PrimaryJourneyNavProps = {
  active: "communities" | "ideas";
};

export function PrimaryJourneyNav({ active }: PrimaryJourneyNavProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const journeys = [
    {
      description: t("Communities that already exist"),
      icon: "users" as const,
      id: "communities" as const,
      label: t("Communities"),
      to: localizedPath("/"),
    },
    {
      description: t("Proposals looking for people"),
      icon: "spark" as const,
      id: "ideas" as const,
      label: t("Ideas"),
      to: localizedPath("/ideas"),
    },
  ];

  return (
    <nav className={styles.nav} aria-label={t("Explore Kintrae")}>
      {journeys.map((journey) => {
        const isActive = active === journey.id;

        return (
          <Link
            aria-current={isActive ? "page" : undefined}
            className={`${styles.link[isActive ? "active" : "inactive"]} ${styles.tone[journey.id]}`}
            key={journey.id}
            prefetch="intent"
            to={journey.to}
          >
            <span className={styles.icon}>
              <Icon name={journey.icon} />
            </span>
            <span className={styles.copy}>
              <strong>{journey.label}</strong>
              <span>{journey.description}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
