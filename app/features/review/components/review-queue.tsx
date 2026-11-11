import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";

import * as styles from "./review-queue.css";
import { SubmissionCard } from "./submission-card";

import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";

export function ReviewQueue({
  disabled = false,
  submissions,
  photosBySubmission,
}: {
  /** Set after a curator disables an organization. */
  disabled?: boolean;
  submissions: SubmissionRecord[];
  photosBySubmission: Record<string, SubmissionPhoto[]>;
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <h1>{t("Review queue")}</h1>
          </div>
        </header>

        {disabled ? (
          <Alert tone="success">
            {t("Organization disabled. It no longer appears on Kintrae.")}
          </Alert>
        ) : null}

        {submissions.length === 0 ? (
          <p className={styles.empty}>No submissions pending review.</p>
        ) : (
          <div className={styles.list}>
            {submissions.map((s) => (
              <SubmissionCard key={s.id} submission={s} photos={photosBySubmission[s.id] ?? []} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
