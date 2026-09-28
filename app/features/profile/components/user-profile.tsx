import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";

import { AccountDataActions } from "./account-data-actions";
import { ManagedOrganizationsList } from "./managed-organizations-list";
import { MemberAffiliationsList } from "./member-affiliations-list";
import * as styles from "./user-profile.css";

import type { AppRole } from "~/lib/auth/user";
import type { MemberAffiliatedOrganization } from "~/lib/member-affiliations/member-affiliations.server";
import type { ManagedOrganization } from "~/lib/ownership/types";

type UserProfileProps = {
  organizations: ManagedOrganization[];
  affiliations: MemberAffiliatedOrganization[];
  profile: {
    email: string;
    name: string;
    role: AppRole;
  };
};

export function UserProfile({ affiliations, organizations, profile }: UserProfileProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Your account")}</p>
          <h1 className={styles.title}>{t("Profile")}</h1>
          <p className={styles.description}>
            {t("Your account information is read-only for now.")}
          </p>
        </header>

        <dl className={styles.details}>
          <div className={styles.row}>
            <dt className={styles.label}>{t("Name")}</dt>
            <dd className={styles.value}>{profile.name}</dd>
          </div>
          <div className={styles.row}>
            <dt className={styles.label}>{t("Email")}</dt>
            <dd className={styles.value}>{profile.email}</dd>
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
