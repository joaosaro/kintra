import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./primary-journey-nav.css";

type PrimaryJourneyNavProps = {
  active: "communities" | "ideas";
};

export function PrimaryJourneyNav({ active }: PrimaryJourneyNavProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <nav className={styles.nav} aria-label={t("Explore Kintrae")}>
      <Link
        aria-current={active === "communities" ? "page" : undefined}
        className={styles.link[active === "communities" ? "active" : "inactive"]}
        to={localizedPath("/")}
      >
        {t("Communities")}
      </Link>
      <Link
        aria-current={active === "ideas" ? "page" : undefined}
        className={styles.link[active === "ideas" ? "active" : "inactive"]}
        to={localizedPath("/ideas")}
      >
        {t("Ideas")}
      </Link>
    </nav>
  );
}
