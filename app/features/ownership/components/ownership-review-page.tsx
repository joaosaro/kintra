import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { OrganizationRemovalReviewCard } from "./organization-removal-review-card";
import * as styles from "./ownership-page.css";

import type {
  OrganizationClaim,
  OrganizationRemovalRequest,
  OwnershipReviewActionError,
} from "~/lib/ownership/types";

export type OwnershipReviewPageProps = {
  actionError: OwnershipReviewActionError | null;
  claims: OrganizationClaim[];
  removalRequests: OrganizationRemovalRequest[];
};

export function OwnershipReviewPage({
  actionError,
  claims,
  removalRequests,
}: OwnershipReviewPageProps) {
  const { t } = useTranslation();
  const actionErrorMessages: Record<OwnershipReviewActionError, string> = {
    removal_confirmation: t("Confirm that you understand deletion is permanent."),
    removal_failed: t("We could not complete the removal review. Reload and try again."),
  };
  const localizedPath = useLocalizedPath();
  const getClaimantLabel = (claim: OrganizationClaim) => {
    if (claim.claimantName) {
      return claim.claimantName;
    }

    if (claim.claimantEmail) {
      return claim.claimantEmail;
    }

    return t("Registered user");
  };

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Curator")}</p>
          <h1 className={styles.title}>{t("Ownership claims")}</h1>
          <p className={styles.intro}>
            {t(
              "Verify that claimants represent an organization before granting management access.",
            )}
          </p>
        </header>
        {actionError ? <Alert tone="error">{actionErrorMessages[actionError]}</Alert> : null}
        {claims.length === 0 ? (
          <p className={styles.muted}>{t("No ownership claims need review.")}</p>
        ) : (
          <div className={styles.list}>
            {claims.map((claim) => (
              <article className={styles.card} key={claim.id}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2 className={styles.cardTitle}>{claim.organizationName}</h2>
                    <p className={styles.muted}>{claim.organizationEmail}</p>
                  </div>
                  <span className={styles.status}>{claim.status.replace("_", " ")}</span>
                </div>
                <p>
                  <strong>{t("Requested by")}:</strong> {getClaimantLabel(claim)}
                </p>
                {claim.claimantEmail ? (
                  <p>
                    <strong>{t("Email")}:</strong> {claim.claimantEmail}
                  </p>
                ) : null}
                <p>
                  <strong>{t("Relationship")}:</strong> {claim.relationship.replaceAll("_", " ")}
                </p>
                {claim.roleTitle ? (
                  <p>
                    <strong>{t("Role or title")}:</strong> {claim.roleTitle}
                  </p>
                ) : null}
                <p className={styles.multiline}>
                  <strong>{t("Verification note")}:</strong> {claim.verificationNote}
                </p>
                <Form className={styles.form} method="post" reloadDocument>
                  <input name="claimId" type="hidden" value={claim.id} />
                  <label className={styles.field}>
                    <strong>{t("Review note")}</strong>
                    <textarea className={styles.textarea} name="reviewNote" />
                  </label>
                  <div className={styles.actions}>
                    <Button name="decision" type="submit" value="approved" variant="primary">
                      {t("Approve ownership")}
                    </Button>
                    <Button name="decision" type="submit" value="needs_information">
                      {t("Request more information")}
                    </Button>
                    <Button name="decision" type="submit" value="rejected" variant="danger">
                      {t("Reject claim")}
                    </Button>
                    <ButtonLink to={localizedPath(`/organizations/${claim.organizationSlug}`)}>
                      {t("View profile")}
                    </ButtonLink>
                  </div>
                </Form>
              </article>
            ))}
          </div>
        )}
        {removalRequests.length > 0 ? (
          <section className={styles.section}>
            <h2>{t("Removal requests")}</h2>
            <p className={styles.muted}>
              {t(
                "Owners asked for these organizations to be deleted. Check the reason before approving; deletion cannot be undone.",
              )}
            </p>
            <div className={styles.list}>
              {removalRequests.map((request) => (
                <OrganizationRemovalReviewCard key={request.id} request={request} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
