import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useRouteLoaderData } from "react-router";

import { BrandMark, Wordmark } from "~/components/brand";
import { Button } from "~/components/ui/button";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { localizePath, unlocalizePath } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AccountMenu } from "./account-menu";
import { AccountTrigger } from "./account-trigger";
import { AddMenu } from "./add-menu";
import { DesktopNavigation } from "./desktop-navigation";
import { MobileNavigationDrawer } from "./mobile-navigation-drawer";
import { ProfileNudge } from "./profile-nudge";
import * as styles from "./site-header.css";

import type { AuthUser } from "~/lib/auth/user";

export function SiteHeader() {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as
    | {
        incompleteOwnedProfileCount: number | null;
        user: AuthUser | null;
        pendingOwnershipClaimCount: number | null;
        pendingReviewCount: number | null;
        pendingTeamJoinRequestCount: number | null;
      }
    | undefined;
  const user = rootData?.user ?? null;
  const incompleteOwnedProfileCount = rootData?.incompleteOwnedProfileCount ?? null;
  const pendingOwnershipClaimCount = rootData?.pendingOwnershipClaimCount ?? null;
  const pendingReviewCount = rootData?.pendingReviewCount ?? null;
  const pendingTeamJoinRequestCount = rootData?.pendingTeamJoinRequestCount ?? null;
  const accountPendingCount =
    (incompleteOwnedProfileCount ?? 0) +
    (pendingOwnershipClaimCount ?? 0) +
    (pendingReviewCount ?? 0) +
    (pendingTeamJoinRequestCount ?? 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const drawerId = useId();
  const routePath = unlocalizePath(location.pathname);
  const returnPath = `${location.pathname}${location.search}`;
  const loginSearch = new URLSearchParams({ next: returnPath });
  const paths = {
    ideasPath: localizedPath("/ideas"),
    loginPath: `${localizedPath("/login")}?${loginSearch.toString()}`,
    submissionPath: localizedPath("/submissions/new"),
  };
  const navState = {
    accountOrganizationsCurrent: routePath === "/profile/organizations",
    adminTeamCurrent: routePath === "/admin/team",
    adminUsersCurrent: routePath === "/admin/users",
    categoriesCurrent:
      routePath === "/review/categories" || routePath.startsWith("/review/categories/"),
    contributeCurrent: routePath === "/submissions/new" || routePath === "/ideas/new",
    discoveryCurrent: routePath === "/" || routePath === "/ideas",
    ideasCurrent: routePath === "/ideas" || routePath.startsWith("/ideas/"),
    mapCurrent: routePath === "/",
    ownershipReviewCurrent: routePath === "/review/ownership",
    profileCurrent: routePath === "/profile",
    profileIdeasCurrent: routePath === "/profile/ideas",
    reviewCurrent:
      routePath === "/review" ||
      (routePath.startsWith("/review/") &&
        routePath !== "/review/ownership" &&
        !routePath.startsWith("/review/categories")),
    savedCurrent: routePath === "/saved",
    submissionsCurrent: routePath === "/submissions" || routePath.startsWith("/submissions/"),
  };
  const counts = {
    accountPendingCount,
    incompleteOwnedProfileCount,
    pendingOwnershipClaimCount,
    pendingReviewCount,
    pendingTeamJoinRequestCount,
  };
  const getLocaleSwitchPath = (nextLocale: "en" | "pt") => {
    const next = `${localizePath(nextLocale, routePath)}${location.search}`;

    return `/locale/${nextLocale}?next=${encodeURIComponent(next)}`;
  };
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const closeAccountMenu = useCallback(() => setAccountMenuOpen(false), []);
  const closeMenu = () => setMenuOpen(false);
  useDismissablePopover({
    onClose: closeAccountMenu,
    open: accountMenuOpen,
    refs: [accountTriggerRef, accountMenuRef],
  });
  const accountTrigger = user ? (
    <AccountTrigger
      accountMenuOpen={accountMenuOpen}
      accountPendingCount={accountPendingCount}
      onClick={() => setAccountMenuOpen((open) => !open)}
      triggerRef={accountTriggerRef}
      user={user}
    />
  ) : null;
  const accountMenu =
    user && accountMenuOpen ? (
      <div ref={accountMenuRef}>
        <AccountMenu
          counts={counts}
          navState={navState}
          onNavigate={closeAccountMenu}
          user={user}
        />
      </div>
    ) : null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.brand}>
          <Link className={styles.logo} to={localizedPath("/")} aria-label={t("Kintrae home")}>
            <BrandMark size={34} />
            <Wordmark size={26} />
          </Link>
        </div>

        <DesktopNavigation
          accountMenu={accountMenu}
          accountTrigger={accountTrigger}
          getLocaleSwitchPath={getLocaleSwitchPath}
          navState={navState}
          paths={paths}
          user={user}
        />

        <div className={styles.menuButtonSlot}>
          <AddMenu compact current={navState.contributeCurrent} />
          <Button
            type="button"
            aria-expanded={menuOpen}
            aria-controls={drawerId}
            onClick={() => setMenuOpen(true)}
          >
            <span aria-hidden="true" className={styles.menuIcon}>
              <i />
              <i />
            </span>
            {t("Menu")}
          </Button>
          {user ? <ProfileNudge placement="menu" user={user} /> : null}
        </div>
      </header>
      {menuOpen ? (
        <MobileNavigationDrawer
          counts={counts}
          drawerId={drawerId}
          getLocaleSwitchPath={getLocaleSwitchPath}
          navState={navState}
          onClose={closeMenu}
          paths={paths}
          user={user}
        />
      ) : null}
    </>
  );
}
