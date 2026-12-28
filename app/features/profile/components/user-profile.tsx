import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { AccountDataActions } from "./account-data-actions";
import { ManagedOrganizationsList } from "./managed-organizations-list";
import { MemberAffiliationsList } from "./member-affiliations-list";
import { ProfileAvatar } from "./profile-avatar";
import * as settingsStyles from "./profile-settings.css";
import * as styles from "./user-profile.css";

import type { AppRole } from "~/lib/auth/user";
import type { MemberAffiliatedOrganization } from "~/lib/member-affiliations/member-affiliations.server";
import type { ManagedOrganization } from "~/lib/ownership/types";

type UserProfileProps = {
  organizations: ManagedOrganization[];
  affiliations: MemberAffiliatedOrganization[];
  profile: {
    avatarUrl: string | null;
    email: string;
    name: string;
    role: AppRole;
  };
};

export function UserProfile({ affiliations, organizations, profile }: UserProfileProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Your account")}</p>
          <h1 className={styles.title}>{t("Profile")}</h1>
          <p className={styles.description}>
            {t("Choose how your name and picture appear to other people on Kintrae.")}
          </p>
          <div className={settingsStyles.profileIdentity}>
            <ProfileAvatar name={profile.name} src={profile.avatarUrl} />
            <ButtonLink to={localizedPath("/profile/settings")}>{t("Edit profile")}</ButtonLink>
          </div>
        </header>

        <dl className={styles.details}>
          <div className={styles.row}>
            <dt className={styles.label}>{t("Name")}</dt>
            <dd className={styles.value} data-replay="mask">
              {profile.name}
            </dd>
          </div>
          <div className={styles.row}>
            <dt className={styles.label}>{t("Email")}</dt>
            <dd className={styles.value} data-replay="mask">
              {profile.email}
            </dd>
          </div>
          <div className={styles.row}>
            <dt className={styles.label}>{t("Role")}</dt>
            <dd className={styles.value}>
              {t(
                profile.role === "admin"
                  ? "Admin"
                  : profile.role === "curator"
                    ? "Curator"
                    : "Member",
              )}
            </dd>
          </div>
        </dl>
        <ManagedOrganizationsList organizations={organizations} />
        <MemberAffiliationsList affiliations={affiliations} />
        <AccountDataActions />
      </main>
    </div>
  );
}
