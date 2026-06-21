import { Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";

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
  const localizedPath = useLocalizedPath();

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Curator</p>
            <h1>Review queue</h1>
          </div>
          <Link to={localizedPath("/review/ownership")}>Ownership claims</Link>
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
