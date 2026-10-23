import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./organization-profile.css";

import type {
  MemberAffiliation,
  MemberAffiliationRelationship,
  PublicMemberAffiliationStats,
} from "~/lib/member-affiliations/member-affiliations.server";
import type { OrganizationDetail } from "~/lib/organizations/types";

export type PeopleConnectedPanelProps = {
  isAuthenticated: boolean;
  memberAffiliation: MemberAffiliation | null;
  organization: OrganizationDetail;
  stats: PublicMemberAffiliationStats;
};

const relationshipLabels = {
  interested: "Interested",
  member: "Member",
  supporter: "Supporter",
} as const satisfies Record<MemberAffiliationRelationship, string>;

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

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
  const visibleMembers = stats.members;
  const anonymousMemberRoles = ["Member", "Supporter", "Interested"] as const;
  const leadMembers = visibleMembers.slice(0, 4);
  const fallbackAvatarCount = Math.max(Math.min(stats.total, 4) - leadMembers.length, 0);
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

  return (
    <section className={styles.connectedPanel} aria-labelledby="people-connected-title">
      {claimNotice}
      <div className={styles.connectedLead}>
        <div
          className={`${styles.connectedAvatars} ${!isAuthenticated ? styles.connectedMemberBlurred : ""}`}
          aria-hidden="true"
        >
          {(isAuthenticated ? leadMembers : anonymousMemberRoles).map((member) => (
            <span key={typeof member === "string" ? member : member.userId}>
              {typeof member !== "string" && member.avatarUrl ? (
                <img src={member.avatarUrl} alt="" referrerPolicy="no-referrer" />
              ) : typeof member !== "string" ? (
                initialsFromName(member.displayName)
              ) : (
                "••"
              )}
            </span>
          ))}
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
        {isAuthenticated && hasConnections ? (
          <div className={styles.connectedChips} aria-label={t("Connection types")}>
            {stats.relationships.slice(0, 4).map((item) => (
              <span key={item.relationship}>
                {t(relationshipLabels[item.relationship])} · {item.count}
              </span>
            ))}
          </div>
        ) : null}
        {hasConnections || !isAuthenticated ? (
          <div
            className={styles.connectedMembers}
            aria-hidden={!isAuthenticated || undefined}
            aria-label={isAuthenticated ? t("Visible member profiles") : undefined}
          >
            {(isAuthenticated ? visibleMembers : anonymousMemberRoles).map((member) => {
              const authenticatedMember = typeof member === "string" ? null : member;
              const content = (
                <>
                  <strong aria-hidden="true">
                    {authenticatedMember?.avatarUrl ? (
                      <img
                        src={authenticatedMember.avatarUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                      />
                    ) : authenticatedMember ? (
                      initialsFromName(authenticatedMember.displayName)
                    ) : (
                      "••"
                    )}
                  </strong>
                  <span>
                    {authenticatedMember
                      ? authenticatedMember.displayName || t("Kintrae member")
                      : typeof member === "string"
                        ? t(member)
                        : ""}
                    {authenticatedMember?.connectionRole === "owner" ? (
                      <small className={styles.connectedOwnerLabel}>{t("Representative")}</small>
                    ) : null}
                  </span>
                </>
              );

              return authenticatedMember ? (
                <Link
                  key={authenticatedMember.userId}
                  to={localizedPath(`/members/${authenticatedMember.userId}`)}
                >
                  {content}
                </Link>
              ) : (
                <span className={styles.connectedMemberBlurred} key={String(member)}>
                  {content}
                </span>
              );
            })}
          </div>
        ) : null}
        {isAuthenticated ? (
          <p className={styles.connectedStatus}>
            {isVisibleHere ? t("You are showing up here") : t("Add your connection")}
          </p>
        ) : (
          <ButtonLink
            size="sm"
            to={`${localizedPath("/login")}?next=${encodeURIComponent(localizedPath(`/organizations/${organization.slug}`))}`}
          >
            {t("Sign in to see who is connected here")}
          </ButtonLink>
        )}
      </div>
    </section>
  );
}
