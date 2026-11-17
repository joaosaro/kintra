import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AddMenu } from "./add-menu";
import { LanguageSwitcher } from "./language-switcher";
import { ProfileNudge } from "./profile-nudge";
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
      <Link
        className={styles.secondary}
        prefetch="intent"
        to={localizedPath("/")}
        aria-current={navState.mapCurrent ? "page" : undefined}
      >
        {t("Communities")}
      </Link>
      <Link
        className={styles.secondary}
        prefetch="intent"
        to={paths.ideasPath}
        aria-current={navState.ideasCurrent ? "page" : undefined}
      >
        {t("Ideas")}
      </Link>
      <Link
        className={styles.saved}
        prefetch="intent"
        to={localizedPath("/saved")}
        aria-current={navState.savedCurrent ? "page" : undefined}
      >
        <Icon className={styles.icon} name="bookmark" />
        {t("Saved")}
      </Link>
      <AddMenu current={navState.contributeCurrent} />
      {user ? (
        <div className={styles.account}>
          {accountTrigger}
          {/* The tip steps aside while the account menu it points to is open. */}
          {accountMenu ?? <ProfileNudge placement="account" user={user} />}
        </div>
      ) : (
        <ButtonLink to={paths.loginPath} rel="nofollow" variant="primary">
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
