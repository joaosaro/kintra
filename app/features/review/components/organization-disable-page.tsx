import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { Field, TextArea } from "~/components/ui/field";
import { useLocalizedPath } from "~/lib/i18n-react";
import { maxArchiveReasonLength } from "~/lib/organizations/archive-reason";

import * as styles from "./organization-disable-page.css";
import * as pageStyles from "./review-queue.css";

type OrganizationDisablePageProps = {
  error?: string;
  name: string;
  slug: string;
};

export function OrganizationDisablePage({ error, name, slug }: OrganizationDisablePageProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isSubmitting = useNavigation().state === "submitting";

  return (
    <div className={pageStyles.page}>
      <SiteHeader />
      <main className={pageStyles.main}>
        <header className={pageStyles.header}>
          <div>
            <p className={pageStyles.eyebrow}>{t("Curator")}</p>
            <h1>{t("Disable {{name}}", { name })}</h1>
          </div>
        </header>

        <Form method="post" className={styles.form}>
          <div className={styles.explanation}>
            <p>
              {t(
                "It disappears from the map, search, its public page, saved lists and member profiles. Its owner can no longer edit it.",
              )}
            </p>
            <p>
              {t(
                "Nothing is deleted: photos, claims and connections are kept, so it can be restored later.",
              )}
            </p>
          </div>

          <Field
            label={t("Reason")}
            hint={t("Internal only. Not shown to the owner or the public.")}
            required
          >
            <TextArea name="reason" rows={4} maxLength={maxArchiveReasonLength} required />
          </Field>

          <label className={styles.confirm}>
            <input type="checkbox" name="confirm" value="yes" required />
            {t("I understand {{name}} will no longer appear on Kintrae.", { name })}
          </label>

          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className={styles.actions}>
            <Button type="submit" variant="danger" loading={isSubmitting}>
              {t("Disable organization")}
            </Button>
            <ButtonLink to={localizedPath(`/organizations/${slug}/edit`)} variant="secondary">
              {t("Cancel")}
            </ButtonLink>
          </div>
        </Form>
      </main>
    </div>
  );
}
