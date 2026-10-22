import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

export function ClaimOrganizationPage({
  error,
  isChallenge = false,
  organization,
}: {
  error?: string;
  isChallenge?: boolean;
  organization: { name: string; slug: string };
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Profile claim")}</p>
          <h1 className={styles.title}>
            {isChallenge
              ? t("Challenge who manages {{name}}", { name: organization.name })
              : t("Claim {{name}}", { name: organization.name })}
          </h1>
          <p className={styles.intro}>
            {isChallenge
              ? t(
                  "Tell Kintrae why the current representative should be reviewed. A curator will check your request before any access changes.",
                )
              : t(
                  "Tell Kintrae how you represent this organization. A curator will review your request before you can manage the profile.",
                )}
          </p>
        </header>
        {error ? <Alert tone="error">{error}</Alert> : null}
        <Form className={styles.form} method="post">
          <label className={styles.field}>
            <strong>{t("Your relationship to the organization")}</strong>
            <select className={styles.input} name="relationship" required>
              <option value="">{t("Choose a relationship")}</option>
              <option value="founder_or_board">{t("Founder or board member")}</option>
              <option value="staff">{t("Staff member")}</option>
              <option value="account_administrator">
                {t("Communications or account administrator")}
              </option>
              <option value="member_or_volunteer">{t("Active member or volunteer")}</option>
              <option value="other">{t("Other representative")}</option>
            </select>
          </label>
          <label className={styles.field}>
            <strong>{t("Role or title")}</strong>
            <input className={styles.input} name="roleTitle" />
          </label>
          <label className={styles.field}>
            <strong>{t("Organization email")}</strong>
            <input className={styles.input} name="organizationEmail" type="email" required />
            <span className={styles.muted}>
              {t("Prefer an email address that will remain with the organization.")}
            </span>
          </label>
          <label className={styles.field}>
            <strong>{t("How can Kintrae verify your relationship?")}</strong>
            <textarea className={styles.textarea} name="verificationNote" required />
          </label>
          <LegalLinks pages={["privacy", "terms", "legal-notice"]} />
          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {isChallenge ? t("Submit challenge") : t("Submit claim")}
            </Button>
            <ButtonLink to={localizedPath(`/organizations/${organization.slug}`)}>
              {t("Cancel")}
            </ButtonLink>
          </div>
        </Form>
      </main>
    </div>
  );
}
