import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { ProfileCompletionBadge } from "~/features/organizations/components/profile-completion-badge";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./user-profile.css";

import type { ManagedOrganization } from "~/lib/ownership/types";

type Props = {
  organizations: ManagedOrganization[];
};

export function ManagedOrganizationsList({ organizations }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.affiliations} aria-labelledby="managed-organizations-title">
      <div className={styles.sectionHeader}>
        <h2 id="managed-organizations-title">{t("Organizations you manage")}</h2>
      </div>
      {organizations.length === 0 ? (
        <p className={styles.emptyState}>{t("You do not manage an organization yet.")}</p>
      ) : (
        <div className={styles.affiliationList}>
          {organizations.map((organization) => (
            <div className={styles.affiliationItem} key={organization.id}>
              <h3>{organization.name}</h3>
              <ProfileCompletionBadge completion={organization.completion} />
              <div className={styles.affiliationActions}>
                <ButtonLink size="sm" to={localizedPath(`/organizations/${organization.slug}`)}>
                  {t("View profile")}
                </ButtonLink>
                <ButtonLink
                  size="sm"
                  to={localizedPath(`/organizations/${organization.slug}/edit`)}
                >
                  {t("Manage organization")}
                </ButtonLink>
              </div>
            </div>
          ))}
        </div>
      )}
      <ButtonLink to={localizedPath("/profile/organizations")}>{t("My organizations")}</ButtonLink>
    </section>
  );
}
