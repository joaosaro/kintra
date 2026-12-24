import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Button } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./site-header.css";

import type { HeaderNavState, HeaderPendingCounts } from "./site-header.types";
import type { AuthUser } from "~/lib/auth/user";

type AccountMenuProps = {
  counts: HeaderPendingCounts;
  navState: HeaderNavState;
  onNavigate: () => void;
  user: AuthUser;
};

export function AccountMenu({ counts, navState, onNavigate, user }: AccountMenuProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.accountMenu}>
      <div className={styles.accountIdentity} data-replay="mask">
        <strong>{user.name}</strong>
        <span className={styles.accountEmail}>{user.email}</span>
      </div>
      <Link
        className={styles.accountLink}
        to={localizedPath("/profile")}
        aria-current={navState.profileCurrent ? "page" : undefined}
        onClick={onNavigate}
      >
        {t("Your profile")}
      </Link>
      <Link
        className={styles.accountLink}
        to={localizedPath("/submissions")}
        aria-current={navState.submissionsCurrent ? "page" : undefined}
        onClick={onNavigate}
      >
        {t("My submissions")}
      </Link>
      <Link
        className={styles.accountLink}
        to={localizedPath("/profile/ideas")}
        aria-current={navState.profileIdeasCurrent ? "page" : undefined}
        onClick={onNavigate}
      >
        {t("My ideas")}
      </Link>
      <Link
        className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
        to={localizedPath("/profile/organizations")}
        aria-current={navState.accountOrganizationsCurrent ? "page" : undefined}
        onClick={onNavigate}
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
            className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
            to={localizedPath("/admin/team")}
            aria-current={navState.adminTeamCurrent ? "page" : undefined}
            onClick={onNavigate}
          >
            {t("Team requests")}
            {counts.pendingTeamJoinRequestCount && counts.pendingTeamJoinRequestCount > 0 ? (
              <span className={styles.reviewPill}>{counts.pendingTeamJoinRequestCount}</span>
            ) : null}
          </Link>
          <Link
            className={styles.accountLink}
            to={localizedPath("/admin/users")}
            aria-current={navState.adminUsersCurrent ? "page" : undefined}
            onClick={onNavigate}
          >
            {t("User administration")}
          </Link>
        </>
      )}
      {counts.pendingReviewCount !== null && (
        <Link
          className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
          to={localizedPath("/review")}
          aria-current={navState.reviewCurrent ? "page" : undefined}
          onClick={onNavigate}
        >
          {t("Review queue")}
          {counts.pendingReviewCount > 0 && (
            <span className={styles.reviewPill}>{counts.pendingReviewCount}</span>
          )}
        </Link>
      )}
      {counts.pendingOwnershipClaimCount !== null && (
        <Link
          className={`${styles.accountLink} ${styles.menuLinkWithPill}`}
          to={localizedPath("/review/ownership")}
          aria-current={navState.ownershipReviewCurrent ? "page" : undefined}
          onClick={onNavigate}
        >
          {t("Profile claims")}
          {counts.pendingOwnershipClaimCount > 0 && (
            <span className={styles.reviewPill}>{counts.pendingOwnershipClaimCount}</span>
          )}
        </Link>
      )}
      {(user.role === "curator" || user.role === "admin") && (
        <Link
          className={styles.accountLink}
          to={localizedPath("/review/categories")}
          aria-current={navState.categoriesCurrent ? "page" : undefined}
          onClick={onNavigate}
        >
          {t("Categories")}
        </Link>
      )}
      <Form action="/logout" method="post">
        <Button fullWidth type="submit" variant="quiet">
          {t("Sign out")}
        </Button>
      </Form>
    </div>
  );
}
