import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";
import { groupConnectedPeople } from "~/lib/members/member-connections";

import { ConnectedPeopleGroups } from "./connected-people-groups";
import { ConnectedPersonAvatar } from "./connected-person-avatar";
import * as styles from "./organization-profile.css";

import type {
  MemberAffiliation,
  PublicMemberAffiliationStats,
} from "~/lib/member-affiliations/member-affiliations.server";
import type { OrganizationDetail } from "~/lib/organizations/types";

export type PeopleConnectedPanelProps = {
  isAuthenticated: boolean;
  memberAffiliation: MemberAffiliation | null;
  organization: OrganizationDetail;
  stats: PublicMemberAffiliationStats;
};

// Signed-out visitors see this synthetic, blurred preview instead of people.
const anonymousPreviewRoles = ["Member", "Supporter", "Interested"] as const;
const leadAvatarCount = 4;

export function PeopleConnectedPanel({
  isAuthenticated,
  memberAffiliation,
  organization,
  stats,
}: PeopleConnectedPanelProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isVisibleHere = memberAffiliation !== null;
  const hasConnections =
    stats.total > 0 || stats.members.some((member) => member.connectionRole === "owner");
  const groups = groupConnectedPeople(stats.members);
  const leadPeople = groups.flatMap((group) => group.people).slice(0, leadAvatarCount);
  const fallbackAvatarCount = Math.max(
    Math.min(stats.total, leadAvatarCount) - leadPeople.length,
    0,
  );
  const canClaimOwnership = !organization.hasVerifiedOwner && !organization.isUmbrella;
  const claimPath = localizedPath(`/organizations/${organization.slug}/claim`);
  const claimLoginPath = `${localizedPath("/login")}?next=${encodeURIComponent(claimPath)}`;

  // Unowned profiles keep the claim prompt visible to everyone, including once
  // people are connected; they are the likeliest representatives.
  const claimNotice = canClaimOwnership ? (
    <div className={styles.connectedOwnership}>
      <span className={styles.connectedOwnershipBadge}>{t("Kintrae managed")}</span>
      <p className={styles.connectedOwnershipText}>
        {isAuthenticated
          ? t(
              "No verified representative yet. If you represent this organization, claim the profile or invite the right person to claim it.",
            )
          : t(
              "No verified representative yet. Sign in to claim this profile or invite the right person to claim it.",
            )}
      </p>
      <ButtonLink to={isAuthenticated ? claimPath : claimLoginPath} size="sm">
        {isAuthenticated ? t("Claim this profile") : t("Sign in to claim")}
      </ButtonLink>
    </div>
  ) : null;

  if (isAuthenticated && !hasConnections && claimNotice) {
    return <section className={styles.connectedPanel}>{claimNotice}</section>;
  }

  if (isAuthenticated && !hasConnections) {
    return null;
  }

  // From here the visitor is either signed out or signed in with people to show.
  return (
    <section className={styles.connectedPanel} aria-labelledby="people-connected-title">
      {claimNotice}
      <div className={styles.connectedLead}>
        <div
          className={`${styles.connectedAvatars} ${!isAuthenticated ? styles.connectedMemberBlurred : ""}`}
          aria-hidden="true"
        >
          {isAuthenticated
            ? leadPeople.map((person) => (
                <ConnectedPersonAvatar
                  avatarUrl={person.avatarUrl}
                  displayName={person.displayName}
                  key={person.userId}
                />
              ))
            : anonymousPreviewRoles.map((role) => <span key={role}>••</span>)}
          {Array.from({ length: hasConnections ? fallbackAvatarCount : 1 }, (_, index) => (
            <span key={`fallback-${index}`} />
          ))}
        </div>
        <div>
          <p className={styles.connectedKicker}>{t("People connected here")}</p>
          <h2 id="people-connected-title">
            {isAuthenticated && hasConnections
              ? t("{{count}} connected", { count: stats.total })
              : t("Who else is here?")}
          </h2>
        </div>
      </div>
      <div className={styles.connectedBody}>
        {isAuthenticated ? (
          <>
            <ConnectedPeopleGroups groups={groups} />
            <p className={styles.connectedStatus}>
              {isVisibleHere ? t("You are showing up here") : t("Add your connection")}
            </p>
          </>
        ) : (
          <>
            <div className={styles.connectedMembers} aria-hidden="true">
              {anonymousPreviewRoles.map((role) => (
                <span
                  className={`${styles.connectedPerson} ${styles.connectedMemberBlurred}`}
                  key={role}
                >
                  <span className={styles.connectedPersonAvatar}>••</span>
                  <span>{t(role)}</span>
                </span>
              ))}
            </div>
            <ButtonLink
              size="sm"
              to={`${localizedPath("/login")}?next=${encodeURIComponent(localizedPath(`/organizations/${organization.slug}`))}`}
            >
              {t("Sign in to see who is connected here")}
            </ButtonLink>
          </>
        )}
      </div>
    </section>
  );
}
