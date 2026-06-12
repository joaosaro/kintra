import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";

import type en from "~/locales/en";

type TKey = keyof typeof en;
import { getSubmissionStatusLabel } from "~/lib/submissions/validation";

import * as styles from "./submissions.css";

import type { SubmissionRecord } from "~/lib/submissions/types";

export function SubmissionsList({
  submissions,
}: {
  submissions: SubmissionRecord[];
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();
  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Your contributions")}</p>
            <h1>{t("My submissions")}</h1>
          </div>
          <Link className={styles.primary} to={localizedPath("/submissions/new")}>
            {t("Add a community group or initiative")}
          </Link>
        </header>

        {submissions.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t("No submissions yet")}</h2>
            <p>
              {t("Share a community group or initiative that should be considered for Kintra.")}
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {submissions.map((submission) => (
              <article className={styles.row} key={submission.id}>
                <div>
                  <span className={styles.status}>
                    {t(getSubmissionStatusLabel(submission.status) as TKey)}
                  </span>
                  <h2>{submission.name || t("Untitled draft")}</h2>
                  <p>
                    {t("Updated")}{" "}
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: "medium",
                    }).format(new Date(submission.updatedAt))}
                  </p>
                </div>
                <div className={styles.rowActions}>
                  <Link to={localizedPath(`/submissions/${submission.id}`)}>
                    {t("View")}
                  </Link>
                  {submission.status === "draft" && (
                    <>
                      <Link to={localizedPath(`/submissions/${submission.id}/edit`)}>
                        {t("Edit")}
                      </Link>
                      <Form
                        action={localizedPath(`/submissions/${submission.id}/delete`)}
                        method="post"
                      >
                        <button type="submit">{t("Delete")}</button>
                      </Form>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
