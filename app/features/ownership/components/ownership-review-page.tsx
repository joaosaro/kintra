import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import { ClaimRepresentativesFieldset } from "./claim-representatives-fieldset";
import { OrganizationRemovalReviewCard } from "./organization-removal-review-card";
import * as styles from "./ownership-page.css";
import { UnownedOrganizationsSection } from "./unowned-organizations-section";

import type { OwnerAssignmentResult, UnownedOrganization } from "~/lib/ownership/owner-assignment";
import type {
  ClaimRepresentative,
  OrganizationClaim,
  OrganizationRemovalRequest,
  OwnershipReviewActionError,
} from "~/lib/ownership/types";

export type OwnershipReviewPageProps = {
  actionError: OwnershipReviewActionError | null;
  claims: OrganizationClaim[];
  ownerAssignment: OwnerAssignmentResult | null;
  removalRequests: OrganizationRemovalRequest[];
  representatives: Record<string, ClaimRepresentative[]>;
  unowned: { organizations: UnownedOrganization[]; total: number };
  unownedQuery: string;
};

export function OwnershipReviewPage({
  actionError,
  claims,
  ownerAssignment,
  removalRequests,
  representatives,
  unowned,
  unownedQuery,
}: OwnershipReviewPageProps) {
  const { t } = useTranslation();
  const actionErrorMessages: Record<OwnershipReviewActionError, string> = {
    removal_confirmation: t("Confirm that you understand the organization will be removed."),
    removal_failed: t("We could not complete the removal review. Reload and try again."),
    replace_selection: t("Select at least one representative to replace."),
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
          <h1 className={styles.title}>{t("Profile claims")}</h1>
          <p className={styles.intro}>
            {t(
              "Verify that claimants represent an organization before granting management access.",
            )}
          </p>
        </header>
        {actionError ? <Alert tone="error">{actionErrorMessages[actionError]}</Alert> : null}
        {claims.length === 0 ? (
          <p className={styles.muted}>{t("No profile claims need review.")}</p>
        ) : (
          <div className={styles.list}>
            {claims.map((claim) => {
              // The claimant is never one of the people a claim can replace.
              const current = (representatives[claim.organizationId] ?? []).filter(
                (representative) => representative.userId !== claim.claimantUserId,
              );

              return (
                <article className={styles.card} key={claim.id}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h2 className={styles.cardTitle}>{claim.organizationName}</h2>
                      <p className={styles.muted} data-replay="mask">
                        {claim.organizationEmail}
                      </p>
                    </div>
                    <span className={styles.status}>{claim.status.replace("_", " ")}</span>
                  </div>
                  <p>
                    <strong>{t("Requested by")}:</strong>{" "}
                    <span data-replay="mask">{getClaimantLabel(claim)}</span>
                  </p>
                  {claim.claimantEmail ? (
                    <p>
                      <strong>{t("Email")}:</strong>{" "}
                      <span data-replay="mask">{claim.claimantEmail}</span>
                    </p>
                  ) : null}
                  <p>
                    <strong>{t("Relationship")}:</strong>{" "}
                    <span data-replay="mask">{claim.relationship.replaceAll("_", " ")}</span>
                  </p>
                  {claim.roleTitle ? (
                    <p>
                      <strong>{t("Role or title")}:</strong>{" "}
                      <span data-replay="mask">{claim.roleTitle}</span>
                    </p>
                  ) : null}
                  <p className={styles.multiline}>
                    <strong>{t("Verification note")}:</strong>{" "}
                    <span data-replay="mask">{claim.verificationNote}</span>
                  </p>
                  <Form className={styles.form} method="post" reloadDocument>
                    <input name="claimId" type="hidden" value={claim.id} />
                    {current.length > 0 ? (
                      <ClaimRepresentativesFieldset representatives={current} />
                    ) : null}
                    <label className={styles.field}>
                      <strong>{t("Review note")}</strong>
                      <textarea className={styles.textarea} name="reviewNote" />
                    </label>
                    <div className={styles.actions}>
                      <Button name="decision" type="submit" value="approved" variant="primary">
                        {current.length > 0 ? t("Add as representative") : t("Approve claim")}
                      </Button>
                      {current.length > 0 ? (
                        <Button name="decision" type="submit" value="approved_replace">
                          {t("Approve and replace")}
                        </Button>
                      ) : null}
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
              );
            })}
          </div>
        )}
        {removalRequests.length > 0 ? (
          <section className={styles.section}>
            <h2>{t("Removal requests")}</h2>
            <p className={styles.muted}>
              {t(
                "Representatives asked for these organizations to be removed. Check the reason before approving; approved organizations are hidden from Kintrae, not deleted.",
              )}
            </p>
            <div className={styles.list}>
              {removalRequests.map((request) => (
                <OrganizationRemovalReviewCard key={request.id} request={request} />
              ))}
            </div>
          </section>
        ) : null}
        <UnownedOrganizationsSection
          organizations={unowned.organizations}
          query={unownedQuery}
          result={ownerAssignment}
          total={unowned.total}
        />
      </main>
    </div>
  );
}
