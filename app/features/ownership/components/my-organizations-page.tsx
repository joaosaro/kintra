import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { ProfileCompletionBadge } from "~/features/organizations/components/profile-completion-badge";
import { useLocalizedPath } from "~/lib/i18n-react";

import { OrganizationRemovalRequestForm } from "./organization-removal-request-form";
import * as styles from "./ownership-page.css";

import type {
  ManagedOrganization,
  MyOrganizationsActionError,
  OrganizationClaim,
  OrganizationRemovalRequest,
} from "~/lib/ownership/types";

export type MyOrganizationsPageProps = {
  actionError: MyOrganizationsActionError | null;
  claims: OrganizationClaim[];
  organizations: ManagedOrganization[];
  removalRequests: OrganizationRemovalRequest[];
};

export function MyOrganizationsPage({
  actionError,
  claims,
  organizations,
  removalRequests,
}: MyOrganizationsPageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const actionErrorMessages: Record<MyOrganizationsActionError, string> = {
    relinquish_failed: t("We could not remove you as manager. Try again."),
    removal_duplicate: t("A removal request for this organization is already waiting for review."),
    removal_failed: t("We could not send the removal request. Try again."),
    removal_reason: t("Explain why the organization should be removed."),
  };
  const removalStatusLabels: Record<OrganizationRemovalRequest["status"], string> = {
    approved: t("Removed"),
    pending: t("Waiting for review"),
    rejected: t("Not removed"),
  };
  const pendingRemovalIds = new Set(
    removalRequests
      .filter((request) => request.status === "pending")
      .map((request) => request.organizationId),
  );

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Your account")}</p>
          <h1 className={styles.title}>{t("My organizations")}</h1>
          <p className={styles.intro}>
            {t(
              "Manage the organization profiles you represent and follow the status of your claims.",
            )}
          </p>
        </header>

        {actionError ? <Alert tone="error">{actionErrorMessages[actionError]}</Alert> : null}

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
                    <span className={styles.status}>
                      {pendingRemovalIds.has(organization.id)
                        ? t("Removal requested")
                        : t("Representative")}
                    </span>
                  </div>
                  <ProfileCompletionBadge completion={organization.completion} />
                  <div className={styles.actions}>
                    <ButtonLink
                      variant="primary"
                      to={localizedPath(`/organizations/${organization.slug}/edit`)}
                    >
                      {t("Manage organization")}
                    </ButtonLink>
                    <ButtonLink
                      to={localizedPath(`/organizations/${organization.slug}/representatives`)}
                    >
                      {t("Add representatives")}
                    </ButtonLink>
                    <ButtonLink to={localizedPath(`/organizations/${organization.slug}`)}>
                      {t("View profile")}
                    </ButtonLink>
                    <Form method="post">
                      <input name="organizationId" type="hidden" value={organization.id} />
                      <Button name="intent" type="submit" value="relinquish" variant="danger">
                        {t("Stop managing")}
                      </Button>
                    </Form>
                  </div>
                  {pendingRemovalIds.has(organization.id) ? null : (
                    <OrganizationRemovalRequestForm
                      organizationId={organization.id}
                      organizationName={organization.name}
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {removalRequests.length > 0 ? (
          <section className={styles.section}>
            <h2>{t("Removal requests")}</h2>
            <div className={styles.list}>
              {removalRequests.map((request) => (
                <article className={styles.card} key={request.id}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{request.organizationName}</h3>
                    <span className={styles.status}>{removalStatusLabels[request.status]}</span>
                  </div>
                  <p className={styles.muted} data-replay="mask">
                    {request.reason}
                  </p>
                  {request.reviewNote ? (
                    <p className={styles.multiline}>
                      <strong>{t("Curator note")}:</strong>{" "}
                      <span data-replay="mask">{request.reviewNote}</span>
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section className={styles.section}>
          <h2>{t("Profile claims")}</h2>
          {claims.length === 0 ? (
            <p className={styles.muted}>{t("You have not submitted any profile claims.")}</p>
          ) : (
            <div className={styles.list}>
              {claims.map((claim) => (
                <article className={styles.card} key={claim.id}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{claim.organizationName}</h3>
                    <span className={styles.status}>{claim.status.replace("_", " ")}</span>
                  </div>
                  {claim.reviewNote ? (
                    <p className={styles.muted} data-replay="mask">
                      {claim.reviewNote}
                    </p>
                  ) : null}
                  <ButtonLink to={localizedPath(`/organizations/${claim.organizationSlug}`)}>
                    {t("View profile")}
                  </ButtonLink>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
