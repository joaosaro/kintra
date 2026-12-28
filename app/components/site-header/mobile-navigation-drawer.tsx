import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Wordmark } from "~/components/brand";
import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { UserAvatar } from "~/components/ui/user-avatar";
import { useLocalizedPath } from "~/lib/i18n-react";

import { LanguageSwitcher } from "./language-switcher";
import * as styles from "./site-header.css";

import type {
  HeaderNavState,
  HeaderPaths,
  HeaderPendingCounts,
  HeaderUser,
} from "./site-header.types";

type MobileNavigationDrawerProps = {
  counts: HeaderPendingCounts;
  drawerId: string;
  getLocaleSwitchPath: (nextLocale: "en" | "pt") => string;
  navState: HeaderNavState;
  onClose: () => void;
  paths: HeaderPaths;
  user: HeaderUser;
};

export function MobileNavigationDrawer({
  counts,
  drawerId,
  getLocaleSwitchPath,
  navState,
  onClose,
  paths,
  user,
}: MobileNavigationDrawerProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.mobileLayer}>
      <button
        className={styles.backdrop}
        type="button"
        aria-label={t("Dismiss mobile navigation")}
        onClick={onClose}
      />
      <section
        className={styles.drawer}
        id={drawerId}
        role="dialog"
        aria-modal="true"
        aria-label={t("Mobile navigation")}
      >
        <div className={styles.drawerHeader}>
          <Wordmark size={24} />
          <Button type="button" aria-label={t("Close menu")} onClick={onClose}>
            {t("Close")}
          </Button>
        </div>

        <nav className={styles.mobileNav} aria-label={t("Mobile menu")}>
          <Link
            prefetch="intent"
            to={localizedPath("/")}
            aria-current={navState.mapCurrent ? "page" : undefined}
            onClick={onClose}
          >
            {t("Communities")}
          </Link>
          <Link
            prefetch="intent"
            to={paths.ideasPath}
            aria-current={navState.ideasCurrent ? "page" : undefined}
            onClick={onClose}
          >
            {t("Ideas")}
          </Link>
          <Link
            prefetch="intent"
            to={localizedPath("/saved")}
            aria-current={navState.savedCurrent ? "page" : undefined}
            onClick={onClose}
          >
            <Icon className={styles.icon} name="bookmark" />
            {t("Saved")}
          </Link>
        </nav>

        <div className={styles.mobileLanguage}>
          <span>{t("Language")}</span>
          <LanguageSwitcher
            className={styles.language}
            label={t("Language")}
            getLocaleSwitchPath={getLocaleSwitchPath}
            onNavigate={onClose}
          />
        </div>

        <div className={styles.mobileAccount}>
          {user ? (
            <>
              <div className={styles.mobileIdentity} data-replay="mask">
                <UserAvatar user={user} />
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
              </div>
              <Link
                to={localizedPath("/profile")}
                aria-current={navState.profileCurrent ? "page" : undefined}
                onClick={onClose}
              >
                {t("Your profile")}
              </Link>
              <Link
                to={localizedPath("/submissions")}
                aria-current={navState.submissionsCurrent ? "page" : undefined}
                onClick={onClose}
              >
                {t("My submissions")}
              </Link>
              <Link
                to={localizedPath("/profile/ideas")}
                aria-current={navState.profileIdeasCurrent ? "page" : undefined}
                onClick={onClose}
              >
                {t("My ideas")}
              </Link>
              <Link
                className={styles.menuLinkWithPill}
                to={localizedPath("/profile/organizations")}
                aria-current={navState.accountOrganizationsCurrent ? "page" : undefined}
                onClick={onClose}
              >
                {t("My organizations")}
                {counts.incompleteOwnedProfileCount && counts.incompleteOwnedProfileCount > 0 ? (
                  <span
                    className={styles.reviewPill}
                    title={t("Profiles to complete")}
                    aria-label={t("Profiles to complete")}
                  >
                    {counts.incompleteOwnedProfileCount}
                  </span>
                ) : null}
              </Link>
              {user.role === "admin" && (
                <>
                  <Link
                    className={styles.menuLinkWithPill}
                    to={localizedPath("/admin/team")}
                    aria-current={navState.adminTeamCurrent ? "page" : undefined}
                    onClick={onClose}
                  >
                    {t("Team requests")}
                    {counts.pendingTeamJoinRequestCount &&
                    counts.pendingTeamJoinRequestCount > 0 ? (
                      <span className={styles.reviewPill}>
                        {counts.pendingTeamJoinRequestCount}
                      </span>
                    ) : null}
                  </Link>
                  <Link
                    to={localizedPath("/admin/users")}
                    aria-current={navState.adminUsersCurrent ? "page" : undefined}
                    onClick={onClose}
                  >
                    {t("User administration")}
                  </Link>
                </>
              )}
              {counts.pendingReviewCount !== null && (
                <Link
                  className={styles.menuLinkWithPill}
                  to={localizedPath("/review")}
                  aria-current={navState.reviewCurrent ? "page" : undefined}
                  onClick={onClose}
                >
                  {t("Review queue")}
                  {counts.pendingReviewCount > 0 && (
                    <span className={styles.reviewPill}>{counts.pendingReviewCount}</span>
                  )}
                </Link>
              )}
              {counts.pendingOwnershipClaimCount !== null && (
                <Link
                  className={styles.menuLinkWithPill}
                  to={localizedPath("/review/ownership")}
                  aria-current={navState.ownershipReviewCurrent ? "page" : undefined}
                  onClick={onClose}
                >
                  {t("Profile claims")}
                  {counts.pendingOwnershipClaimCount > 0 && (
                    <span className={styles.reviewPill}>{counts.pendingOwnershipClaimCount}</span>
                  )}
                </Link>
              )}
              {(user.role === "curator" || user.role === "admin") && (
                <Link
                  to={localizedPath("/review/categories")}
                  aria-current={navState.categoriesCurrent ? "page" : undefined}
                  onClick={onClose}
                >
                  {t("Categories")}
                </Link>
              )}
              <Form action="/logout" method="post">
                <Button fullWidth type="submit" variant="quiet">
                  {t("Sign out")}
                </Button>
              </Form>
            </>
          ) : (
            <ButtonLink
              fullWidth
              to={paths.loginPath}
              rel="nofollow"
              variant="primary"
              onClick={onClose}
            >
              {t("Sign in")}
            </ButtonLink>
          )}
        </div>
      </section>
    </div>
  );
}
