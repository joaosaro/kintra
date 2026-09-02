import { useTranslation } from "react-i18next";
import { Form } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { useLocale, useLocalizedPath } from "~/lib/i18n-react";
import { getSubmissionStatusLabel } from "~/lib/submissions/validation";

import * as styles from "./submissions.css";

import type { SubmissionRecord } from "~/lib/submissions/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

export function SubmissionsList({ submissions }: { submissions: SubmissionRecord[] }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Your contributions")}</p>
            <h1>{t("My submissions")}</h1>
          </div>
          <ButtonLink variant="primary" to={localizedPath("/submissions/new")}>
            {t("Add a community or initiative")}
          </ButtonLink>
        </header>

        {submissions.length === 0 ? (
          <div className={styles.empty}>
            <h2>{t("No submissions yet")}</h2>
            <p>{t("Share a community or initiative that should be considered for Kintrae.")}</p>
          </div>
        ) : (
          <div className={styles.list}>
            {submissions.map((submission) => (
              <article className={styles.row} key={submission.id}>
                <div>
                  <span className={styles.status}>
                    {t(getSubmissionStatusLabel(submission.status) as TKey)}
                  </span>
                  <h2>{submission.name || t("Untitled submission")}</h2>
                  <p>
                    {t("Updated")}{" "}
                    {new Intl.DateTimeFormat(locale, {
                      dateStyle: "medium",
                    }).format(new Date(submission.updatedAt))}
                  </p>
                </div>
                <div className={styles.rowActions}>
                  <ButtonLink size="sm" to={localizedPath(`/submissions/${submission.id}`)}>
                    {t("View")}
                  </ButtonLink>
                  {submission.status === "pending_review" && (
                    <>
                      <ButtonLink
                        size="sm"
                        to={localizedPath(`/submissions/${submission.id}/edit`)}
                      >
                        {t("Edit submission")}
                      </ButtonLink>
                      <Form
                        action={localizedPath(`/submissions/${submission.id}/delete`)}
                        method="post"
                      >
                        <Button size="sm" type="submit" variant="danger">
                          {t("Delete submission")}
                        </Button>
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
