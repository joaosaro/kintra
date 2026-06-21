import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

import type { ManagedOrganization, OrganizationClaim } from "~/lib/ownership/types";

export function MyOrganizationsPage({
  claims,
  organizations,
}: {
  claims: OrganizationClaim[];
  organizations: ManagedOrganization[];
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Your account")}</p>
          <h1 className={styles.title}>{t("My organizations")}</h1>
          <p className={styles.intro}>
            {t("Manage organization profiles you own and follow the status of ownership claims.")}
          </p>
        </header>

        <section className={styles.section}>
          <h2>{t("Organizations you manage")}</h2>
          {organizations.length === 0 ? (
            <p className={styles.muted}>{t("You do not manage an organization yet.")}</p>
          ) : (
            <div className={styles.list}>
              {organizations.map((organization) => (
                <article className={styles.card} key={organization.id}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{organization.name}</h3>
                    <span className={styles.status}>{t("Owner")}</span>
                  </div>
                  <div className={styles.actions}>
                    <Link
                      className={styles.primary}
                      to={localizedPath(`/organizations/${organization.slug}/edit`)}
                    >
                      {t("Manage organization")}
                    </Link>
                    <Link
                      className={styles.secondary}
                      to={localizedPath(`/organizations/${organization.slug}`)}
                    >
                      {t("View profile")}
                    </Link>
                    <Form method="post">
                      <input name="organizationId" type="hidden" value={organization.id} />
                      <button
                        className={styles.danger}
                        name="intent"
                        type="submit"
                        value="relinquish"
                      >
                        {t("Stop managing")}
                      </button>
                    </Form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className={styles.section}>
          <h2>{t("Ownership claims")}</h2>
          {claims.length === 0 ? (
            <p className={styles.muted}>{t("You have not submitted any ownership claims.")}</p>
          ) : (
            <div className={styles.list}>
              {claims.map((claim) => (
                <article className={styles.card} key={claim.id}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{claim.organizationName}</h3>
                    <span className={styles.status}>{claim.status.replace("_", " ")}</span>
                  </div>
                  {claim.reviewNote ? <p className={styles.muted}>{claim.reviewNote}</p> : null}
                  <Link
                    className={styles.secondary}
                    to={localizedPath(`/organizations/${claim.organizationSlug}`)}
                  >
                    {t("View profile")}
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
