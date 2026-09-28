import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

import type { OrganizationClaim } from "~/lib/ownership/types";

export function OwnershipReviewPage({ claims }: { claims: OrganizationClaim[] }) {
  const { t } = useTranslation();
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
                <p>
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
      </main>
    </div>
  );
}
