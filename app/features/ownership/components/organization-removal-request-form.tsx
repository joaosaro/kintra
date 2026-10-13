import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { Button } from "~/components/ui/button";

import * as styles from "./ownership-page.css";

export type OrganizationRemovalRequestFormProps = {
  organizationId: string;
  organizationName: string;
};

export function OrganizationRemovalRequestForm({
  organizationId,
  organizationName,
}: OrganizationRemovalRequestFormProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const submitting =
    navigation.state !== "idle" &&
    navigation.formData?.get("intent") === "request_removal" &&
    navigation.formData.get("organizationId") === organizationId;

  return (
    <details className={styles.disclosure}>
      <summary className={styles.disclosureSummary}>{t("Request removal")}</summary>
      <Form className={styles.form} method="post">
        <input name="organizationId" type="hidden" value={organizationId} />
        <p className={styles.muted}>
          {t(
            "A curator will review your request. If approved, {{name}} and its photos are permanently deleted from Kintrae.",
            { name: organizationName },
          )}
        </p>
        <label className={styles.field}>
          <strong>{t("Why should this organization be removed?")}</strong>
          <textarea className={styles.textarea} maxLength={2000} name="reason" required />
        </label>
        <div className={styles.actions}>
          <Button
            loading={submitting}
            name="intent"
            type="submit"
            value="request_removal"
            variant="danger"
          >
            {t("Send removal request")}
          </Button>
        </div>
      </Form>
    </details>
  );
}
