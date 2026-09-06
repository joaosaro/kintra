import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { LanguageSwitcher } from "./language-switcher";
import * as styles from "./site-header.css";

import type { HeaderNavState, HeaderPaths, HeaderUser } from "./site-header.types";
import type { ReactNode } from "react";

type DesktopNavigationProps = {
  accountMenu: ReactNode;
  accountTrigger: ReactNode;
  getLocaleSwitchPath: (nextLocale: "en" | "pt") => string;
  navState: HeaderNavState;
  paths: HeaderPaths;
  user: HeaderUser;
};

export function DesktopNavigation({
  accountMenu,
  accountTrigger,
  getLocaleSwitchPath,
  navState,
  paths,
  user,
}: DesktopNavigationProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <nav className={styles.desktopNav} aria-label={t("Main navigation")}>
      {!navState.discoveryCurrent ? (
        <>
          <Link
            className={styles.secondary}
            to={localizedPath("/")}
            aria-current={navState.mapCurrent ? "page" : undefined}
          >
            {t("Map")}
          </Link>
          <Link
            className={styles.secondary}
            to={paths.ideasPath}
            aria-current={navState.ideasCurrent ? "page" : undefined}
          >
            {t("Ideas")}
          </Link>
        </>
      ) : null}
      <Link
        className={styles.secondary}
        to={localizedPath("/about")}
        aria-current={navState.aboutCurrent ? "page" : undefined}
      >
        {t("About")}
      </Link>
      <Link
        className={styles.saved}
        to={localizedPath("/saved")}
        aria-current={navState.savedCurrent ? "page" : undefined}
      >
        <Icon className={styles.icon} name="bookmark" />
        {t("Saved")}
      </Link>
      {!navState.discoveryCurrent ? (
        <ButtonLink
          size="md"
          to={navState.ideasCurrent ? localizedPath("/ideas/new") : paths.submissionPath}
          variant={navState.contributeCurrent ? "primary" : "secondary"}
        >
          {navState.ideasCurrent ? t("Start an idea") : t("Add a community")}
        </ButtonLink>
      ) : null}
      {user ? (
        <div className={styles.account}>
          {accountTrigger}
          {accountMenu}
        </div>
      ) : (
        <ButtonLink to={paths.loginPath} variant="primary">
          {t("Sign in")}
        </ButtonLink>
      )}
      <LanguageSwitcher
        className={styles.language}
        label={t("Language")}
        getLocaleSwitchPath={getLocaleSwitchPath}
      />
    </nav>
  );
}
