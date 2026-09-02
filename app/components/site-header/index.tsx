import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link, useLocation, useRouteLoaderData } from "react-router";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { UserAvatar } from "~/components/ui/user-avatar";
import { localeLabels, localizePath, unlocalizePath } from "~/lib/i18n";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./site-header.css";

import type { AuthUser } from "~/lib/auth/user";

export function SiteHeader() {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const rootData = useRouteLoaderData("root") as
    | {
        user: AuthUser | null;
        pendingOwnershipClaimCount: number | null;
        pendingReviewCount: number | null;
        pendingTeamJoinRequestCount: number | null;
      }
    | undefined;
  const user = rootData?.user ?? null;
  const pendingOwnershipClaimCount = rootData?.pendingOwnershipClaimCount ?? null;
  const pendingReviewCount = rootData?.pendingReviewCount ?? null;
  const pendingTeamJoinRequestCount = rootData?.pendingTeamJoinRequestCount ?? null;
  const accountPendingCount =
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
  const loginPath = `${localizedPath("/login")}?${loginSearch.toString()}`;
  const submissionPath = localizedPath("/submissions/new");
  const ideasPath = localizedPath("/ideas");
  const mapCurrent = routePath === "/";
  const aboutCurrent = routePath === "/about";
  const ideasCurrent = routePath === "/ideas" || routePath.startsWith("/ideas/");
  const contributeCurrent = routePath === "/submissions/new";
  const profileCurrent = routePath === "/profile";
  const profileIdeasCurrent = routePath === "/profile/ideas";
  const accountOrganizationsCurrent = routePath === "/profile/organizations";
  const adminTeamCurrent = routePath === "/admin/team";
  const adminUsersCurrent = routePath === "/admin/users";
  const submissionsCurrent = routePath === "/submissions" || routePath.startsWith("/submissions/");
  const reviewCurrent =
    routePath === "/review" ||
    (routePath.startsWith("/review/") && routePath !== "/review/ownership");
  const ownershipReviewCurrent = routePath === "/review/ownership";
  const localeSwitchPath = (nextLocale: "en" | "pt") => {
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

  return (
    <>
      <header className={styles.header}>
        <div className={styles.brand}>
          <Link className={styles.logo} to={localizedPath("/")} aria-label={t("Kintrae home")}>
            <img src="/logo.svg" alt="Kintrae" className={styles.logoImage} />
          </Link>
        </div>

        <nav className={styles.desktopNav} aria-label={t("Main navigation")}>
          <Link
            className={styles.secondary}
            to={localizedPath("/")}
            aria-current={mapCurrent ? "page" : undefined}
          >
            {t("Map")}
          </Link>
          <Link
            className={styles.secondary}
            to={ideasPath}
            aria-current={ideasCurrent ? "page" : undefined}
          >
            {t("Ideas")}
          </Link>
          <Link
            className={styles.secondary}
            to={localizedPath("/about")}
            aria-current={aboutCurrent ? "page" : undefined}
          >
            {t("About")}
          </Link>
          <Link
            className={styles.saved}
            to={localizedPath("/saved")}
            aria-current={routePath === "/saved" ? "page" : undefined}
          >
            <Icon className={styles.icon} name="bookmark" />
            {t("Saved")}
          </Link>
          <ButtonLink
            size="md"
            to={submissionPath}
            variant={contributeCurrent ? "primary" : "secondary"}
          >
            {t("Add a community")}
          </ButtonLink>
          {user ? (
            <div className={styles.account}>
              <Button
                ref={accountTriggerRef}
                type="button"
                variant="quiet"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <UserAvatar user={user} />
                <span className={styles.accountName}>{user.name}</span>
                {accountPendingCount > 0 ? (
                  <span className={styles.summaryPill}>{accountPendingCount}</span>
                ) : null}
              </Button>
              {accountMenuOpen ? (
                <div className={styles.accountMenu} ref={accountMenuRef}>
                  <div className={styles.accountIdentity}>
                    <strong>{user.name}</strong>
                    <span className={styles.accountEmail}>{user.email}</span>
                  </div>
                  <Link
                    className={styles.accountLink}
                    to={localizedPath("/profile")}
                    aria-current={profileCurrent ? "page" : undefined}
                    onClick={closeAccountMenu}
                  >
                    {t("View profile")}
                  </Link>
                  <Link
                    className={styles.accountLink}
                    to={localizedPath("/submissions")}
                    aria-current={submissionsCurrent ? "page" : undefined}
                    onClick={closeAccountMenu}
                  >
                    {t("My submissions")}
                  </Link>
                  <Link
                    className={styles.accountLink}
                    to={localizedPath("/profile/ideas")}
                    aria-current={profileIdeasCurrent ? "page" : undefined}
                    onClick={closeAccountMenu}
                  >
                    {t("My ideas")}
                  </Link>
                  <Link
                    className={styles.accountLink}
                    to={localizedPath("/profile/organizations")}
                    aria-current={accountOrganizationsCurrent ? "page" : undefined}
                    onClick={closeAccountMenu}
                  >
                    {t("My organizations")}
                  </Link>
                  {user.role === "admin" && (
                    <>
                      <Link
                        className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
                        to={localizedPath("/admin/team")}
                        aria-current={adminTeamCurrent ? "page" : undefined}
                        onClick={closeAccountMenu}
                      >
                        {t("Team requests")}
                        {pendingTeamJoinRequestCount && pendingTeamJoinRequestCount > 0 ? (
                          <span className={styles.reviewPill}>{pendingTeamJoinRequestCount}</span>
                        ) : null}
                      </Link>
                      <Link
                        className={styles.accountLink}
                        to={localizedPath("/admin/users")}
                        aria-current={adminUsersCurrent ? "page" : undefined}
                        onClick={closeAccountMenu}
                      >
                        {t("User administration")}
                      </Link>
                    </>
                  )}
                  {pendingReviewCount !== null && (
                    <Link
                      className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
                      to={localizedPath("/review")}
                      aria-current={reviewCurrent ? "page" : undefined}
                      onClick={closeAccountMenu}
                    >
                      {t("Review queue")}
                      {pendingReviewCount > 0 && (
                        <span className={styles.reviewPill}>{pendingReviewCount}</span>
                      )}
                    </Link>
                  )}
                  {pendingOwnershipClaimCount !== null && (
                    <Link
                      className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
                      to={localizedPath("/review/ownership")}
                      aria-current={ownershipReviewCurrent ? "page" : undefined}
                      onClick={closeAccountMenu}
                    >
                      {t("Ownership claims")}
                      {pendingOwnershipClaimCount > 0 && (
                        <span className={styles.reviewPill}>{pendingOwnershipClaimCount}</span>
                      )}
                    </Link>
                  )}
                  <Form action="/logout" method="post">
                    <Button fullWidth type="submit" variant="quiet">
                      {t("Sign out")}
                    </Button>
                  </Form>
                </div>
              ) : null}
            </div>
          ) : (
            <ButtonLink to={loginPath} variant="primary">
              {t("Sign in")}
            </ButtonLink>
          )}
          <div className={styles.language} aria-label={t("Language")}>
            {(["pt", "en"] as const).map((supportedLocale) => (
              <Link
                aria-current={locale === supportedLocale ? "true" : undefined}
                key={supportedLocale}
                to={localeSwitchPath(supportedLocale)}
              >
                {localeLabels[supportedLocale]}
              </Link>
            ))}
          </div>
        </nav>

        <div className={styles.menuButtonSlot}>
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
        </div>
      </header>
      {menuOpen ? (
        <div className={styles.mobileLayer}>
          <button
            className={styles.backdrop}
            type="button"
            aria-label={t("Dismiss mobile navigation")}
            onClick={closeMenu}
          />
          <section
            className={styles.drawer}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label={t("Mobile navigation")}
          >
            <div className={styles.drawerHeader}>
              <img src="/logo.svg" alt="Kintrae" className={styles.drawerLogoImage} />
              <Button type="button" aria-label={t("Close menu")} onClick={closeMenu}>
                {t("Close")}
              </Button>
            </div>

            <nav className={styles.mobileNav} aria-label={t("Mobile menu")}>
              <Link
                to={localizedPath("/")}
                aria-current={mapCurrent ? "page" : undefined}
                onClick={closeMenu}
              >
                {t("Map")}
              </Link>
              <Link
                to={ideasPath}
                aria-current={ideasCurrent ? "page" : undefined}
                onClick={closeMenu}
              >
                {t("Ideas")}
              </Link>
              <Link
                to={localizedPath("/about")}
                aria-current={aboutCurrent ? "page" : undefined}
                onClick={closeMenu}
              >
                {t("About")}
              </Link>
              <Link
                to={localizedPath("/saved")}
                aria-current={routePath === "/saved" ? "page" : undefined}
                onClick={closeMenu}
              >
                <Icon className={styles.icon} name="bookmark" />
                {t("Saved")}
              </Link>
              <ButtonLink
                fullWidth
                to={submissionPath}
                variant={contributeCurrent ? "primary" : "secondary"}
                onClick={closeMenu}
              >
                {t("Add a community")}
              </ButtonLink>
            </nav>

            <div className={styles.mobileAccount}>
              {user ? (
                <>
                  <div className={styles.mobileIdentity}>
                    <UserAvatar user={user} />
                    <div>
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  </div>
                  <Link
                    to={localizedPath("/profile")}
                    aria-current={profileCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {t("View profile")}
                  </Link>
                  <Link
                    to={localizedPath("/submissions")}
                    aria-current={submissionsCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {t("My submissions")}
                  </Link>
                  <Link
                    to={localizedPath("/profile/ideas")}
                    aria-current={profileIdeasCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {t("My ideas")}
                  </Link>
                  <Link
                    to={localizedPath("/profile/organizations")}
                    aria-current={accountOrganizationsCurrent ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {t("My organizations")}
                  </Link>
                  {user.role === "admin" && (
                    <>
                      <Link
                        className={styles.menuLinkWithPill}
                        to={localizedPath("/admin/team")}
                        aria-current={adminTeamCurrent ? "page" : undefined}
                        onClick={closeMenu}
                      >
                        {t("Team requests")}
                        {pendingTeamJoinRequestCount && pendingTeamJoinRequestCount > 0 ? (
                          <span className={styles.reviewPill}>{pendingTeamJoinRequestCount}</span>
                        ) : null}
                      </Link>
                      <Link
                        to={localizedPath("/admin/users")}
                        aria-current={adminUsersCurrent ? "page" : undefined}
                        onClick={closeMenu}
                      >
                        {t("User administration")}
                      </Link>
                    </>
                  )}
                  {pendingReviewCount !== null && (
                    <Link
                      className={styles.menuLinkWithPill}
                      to={localizedPath("/review")}
                      aria-current={reviewCurrent ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      {t("Review queue")}
                      {pendingReviewCount > 0 && (
                        <span className={styles.reviewPill}>{pendingReviewCount}</span>
                      )}
                    </Link>
                  )}
                  {pendingOwnershipClaimCount !== null && (
                    <Link
                      className={styles.menuLinkWithPill}
                      to={localizedPath("/review/ownership")}
                      aria-current={ownershipReviewCurrent ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      {t("Ownership claims")}
                      {pendingOwnershipClaimCount > 0 && (
                        <span className={styles.reviewPill}>{pendingOwnershipClaimCount}</span>
                      )}
                    </Link>
                  )}
                  <Form action="/logout" method="post">
                    <Button fullWidth type="submit" variant="quiet">
                      {t("Sign out")}
                    </Button>
                  </Form>
                </>
              ) : (
                <ButtonLink fullWidth to={loginPath} variant="primary" onClick={closeMenu}>
                  {t("Sign in")}
                </ButtonLink>
              )}
              <div className={styles.mobileLanguage}>
                <span>{t("Language")}</span>
                {(["pt", "en"] as const).map((supportedLocale) => (
                  <Link
                    aria-current={locale === supportedLocale ? "true" : undefined}
                    key={supportedLocale}
                    to={localeSwitchPath(supportedLocale)}
                    onClick={closeMenu}
                  >
                    {localeLabels[supportedLocale]}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
