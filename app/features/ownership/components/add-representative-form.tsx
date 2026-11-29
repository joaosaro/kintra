import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";

import * as styles from "./ownership-page.css";

import type { RepresentativesActionResult } from "~/lib/ownership/representative-forms";

export type AddRepresentativeFormProps = {
  result: RepresentativesActionResult | null;
};

export function AddRepresentativeForm({ result }: AddRepresentativeFormProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const error = result && "error" in result ? result.error : null;
  const errorMessages: Record<NonNullable<typeof error>, string> = {
    account_not_found: t(
      "No Kintrae account uses that email. Ask the person to sign in to Kintrae once, then add them.",
    ),
    already_representative: t("That person is already a representative."),
    email_required: t("Enter the person's account email."),
    failed: t("We could not add this person. Try again."),
    leave_failed: t("We could not remove you as manager. Try again."),
    limit_reached: t("You have reached the daily limit for adding people. Try again tomorrow."),
    remove_failed: t("We could not remove this representative. Reload and try again."),
  };

  return (
    // A new key empties the field after someone is added.
    <Form
      className={styles.form}
      key={result && "added" in result ? "added" : "idle"}
      method="post"
    >
      <label className={styles.field}>
        <strong>{t("Person's account email")}</strong>
        <input autoComplete="off" className={styles.input} name="email" required type="email" />
        <span className={styles.muted}>
          {t(
            "They get access right away, with the same rights as you: they can edit the profile and add other representatives. Only Kintrae can remove them.",
          )}
        </span>
      </label>
      {error ? <Alert tone="error">{errorMessages[error]}</Alert> : null}
      {result && "added" in result ? (
        <Alert tone="success">{t("Representative added.")}</Alert>
      ) : null}
      <div className={styles.actions}>
        <Button
          loading={navigation.formData?.get("intent") === "add"}
          name="intent"
          type="submit"
          value="add"
          variant="primary"
        >
          {t("Add representative")}
        </Button>
      </div>
    </Form>
  );
}
