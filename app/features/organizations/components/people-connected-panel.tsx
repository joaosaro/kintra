import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getPublicConnectionPreview, groupConnectedPeople } from "~/lib/members/member-connections";

import { ConnectedPeopleGroups } from "./connected-people-groups";
import { ConnectedPeopleTeaser } from "./connected-people-teaser";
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
  // Signed-out visitors get the public total only; their page data holds no people.
  const publicPreview = isAuthenticated
    ? null
    : getPublicConnectionPreview(organization.connectionCount);
  const hasPeopleToShow = isAuthenticated ? hasConnections : publicPreview !== null;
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

  // Nobody connected: no people section for anyone, signed in or not.
  if (!hasPeopleToShow) {
    return claimNotice ? <section className={styles.connectedPanel}>{claimNotice}</section> : null;
  }

  if (publicPreview) {
    return (
      <section className={styles.connectedPanel} aria-labelledby="people-connected-title">
        {claimNotice}
        <ConnectedPeopleTeaser organizationSlug={organization.slug} preview={publicPreview} />
      </section>
    );
  }

  return (
    <section className={styles.connectedPanel} aria-labelledby="people-connected-title">
      {claimNotice}
      <div className={styles.connectedLead}>
        <div className={styles.connectedAvatars} aria-hidden="true">
          {leadPeople.map((person) => (
            <ConnectedPersonAvatar
              avatarUrl={person.avatarUrl}
              displayName={person.displayName}
              key={person.userId}
            />
          ))}
          {Array.from({ length: fallbackAvatarCount }, (_, index) => (
            <span key={`fallback-${index}`} />
          ))}
        </div>
        <div>
          <p className={styles.connectedKicker}>{t("People connected here")}</p>
          <h2 id="people-connected-title">{t("{{count}} connected", { count: stats.total })}</h2>
        </div>
      </div>
      <div className={styles.connectedBody}>
        <ConnectedPeopleGroups groups={groups} />
        <p className={styles.connectedStatus}>
          {isVisibleHere ? t("You are showing up here") : t("Add your connection")}
        </p>
      </div>
    </section>
  );
}
