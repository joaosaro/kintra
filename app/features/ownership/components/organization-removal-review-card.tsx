import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { Button, ButtonLink } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

import type { OrganizationRemovalRequest } from "~/lib/ownership/types";

export type OrganizationRemovalReviewCardProps = {
  request: OrganizationRemovalRequest;
};

export function OrganizationRemovalReviewCard({ request }: OrganizationRemovalReviewCardProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{request.organizationName}</h3>
        <span className={styles.status}>{t("Removal requested")}</span>
      </div>
      <p className={styles.multiline}>
        <strong>{t("Reason")}:</strong> {request.reason}
      </p>
      <Form className={styles.form} method="post" reloadDocument>
        <input name="removalRequestId" type="hidden" value={request.id} />
        <label className={styles.field}>
          <strong>{t("Review note")}</strong>
          <textarea className={styles.textarea} maxLength={2000} name="reviewNote" />
        </label>
        <label>
          <input name="confirmDeletion" type="checkbox" value="yes" />{" "}
          {t(
            "I understand that deleting removes the organization, its photos, claims, connections, and saves permanently.",
          )}
        </label>
        <div className={styles.actions}>
          <Button name="decision" type="submit" value="approved" variant="danger">
            {t("Delete organization")}
          </Button>
          <Button name="decision" type="submit" value="rejected">
            {t("Keep organization")}
          </Button>
          <ButtonLink to={localizedPath(`/organizations/${request.organizationSlug}`)}>
            {t("View profile")}
          </ButtonLink>
        </div>
      </Form>
    </article>
  );
}
