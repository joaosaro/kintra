import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Alert } from "~/components/ui/alert";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ownership-page.css";

export function ClaimOrganizationPage({
  error,
  organization,
}: {
  error?: string;
  organization: { name: string; slug: string };
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>{t("Organization ownership")}</p>
          <h1 className={styles.title}>{t("Claim {{name}}", { name: organization.name })}</h1>
          <p className={styles.intro}>
            {t(
              "Tell Kintrae how you represent this organization. A curator will review your request before ownership is granted.",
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
          <div className={styles.actions}>
            <button className={styles.primary} type="submit">
              {t("Submit claim")}
            </button>
            <Link
              className={styles.secondary}
              to={localizedPath(`/organizations/${organization.slug}`)}
            >
              {t("Cancel")}
            </Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
