import { useTranslation } from "react-i18next";

import { SiteHeader } from "~/components/ui/site-header";

import * as styles from "./review-queue.css";
import { SubmissionCard } from "./submission-card";

import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";

export function ReviewQueue({
  submissions,
  photosBySubmission,
}: {
  submissions: SubmissionRecord[];
  photosBySubmission: Record<string, SubmissionPhoto[]>;
}) {
  const { t } = useTranslation();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <h1>{t("Review queue")}</h1>
          </div>
        </header>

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
