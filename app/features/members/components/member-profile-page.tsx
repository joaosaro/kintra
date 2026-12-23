import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { MemberConnectionGroups } from "./member-connection-groups";
import * as styles from "./member-profile-page.css";

import type { MemberProfile } from "~/lib/members/member-profile.server";

export type MemberProfilePageProps = {
  isOwnProfile: boolean;
  profile: MemberProfile;
};

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function MemberProfilePage({ isOwnProfile, profile }: MemberProfilePageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const displayName = profile.displayName || t("Kintrae member");
  const isRepresentative = profile.connections.some((connection) =>
    connection.relationships.includes("owner"),
  );

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <article className={styles.card} aria-labelledby="member-profile-name">
          <div data-replay="hide" className={styles.photo} aria-hidden="true">
            {profile.avatarUrl ? (
              <img
                alt=""
                height="128"
                referrerPolicy="no-referrer"
                src={profile.avatarUrl}
                width="128"
              />
            ) : (
              initialsFromName(displayName)
            )}
          </div>
          <div className={styles.bio}>
            <div>
              <h1 data-replay="mask" className={styles.name} id="member-profile-name">
                {displayName}
              </h1>
              <p className={styles.role}>
                {isRepresentative ? t("Organization representative") : t("Kintrae member")}
              </p>
            </div>
            {isOwnProfile ? (
              <div className={styles.ownProfile}>
                <span>{t("This is how signed-in people see your profile.")}</span>
                <ButtonLink size="sm" to={localizedPath("/profile/settings")}>
                  {t("Edit name and photo")}
                </ButtonLink>
              </div>
            ) : null}
            <section className={styles.connections} aria-labelledby="member-connections-title">
              <h2 id="member-connections-title">{t("Kintrae connections")}</h2>
              <MemberConnectionGroups connections={profile.connections} />
            </section>
            <p className={styles.note}>
              {t(
                "Member, supporter, and interested connections are self-declared. Representatives are verified by Kintrae.",
              )}
            </p>
          </div>
        </article>
      </main>
    </div>
  );
}
