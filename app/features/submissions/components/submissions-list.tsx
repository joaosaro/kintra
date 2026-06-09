import { Form, Link } from "react-router";
import { SiteHeader } from "~/components/ui/site-header";
import type { SubmissionRecord } from "~/lib/submissions/types";
import { getSubmissionStatusLabel } from "~/lib/submissions/validation";
import * as styles from "./submissions.css";

export function SubmissionsList({
  submissions,
}: {
  submissions: SubmissionRecord[];
}) {
  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Your contributions</p>
            <h1>My submissions</h1>
          </div>
          <Link className={styles.primary} to="/submissions/new">
            Add a community group or initiative
          </Link>
        </header>

        {submissions.length === 0 ? (
          <div className={styles.empty}>
            <h2>No submissions yet</h2>
            <p>
              Share a community group or initiative that should be considered
              for Kintra.
            </p>
          </div>
        ) : (
          <div className={styles.list}>
            {submissions.map((submission) => (
              <article className={styles.row} key={submission.id}>
                <div>
                  <span className={styles.status}>
                    {getSubmissionStatusLabel(submission.status)}
                  </span>
                  <h2>{submission.name || "Untitled draft"}</h2>
                  <p>
                    Updated{" "}
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                    }).format(new Date(submission.updatedAt))}
                  </p>
                </div>
                <div className={styles.rowActions}>
                  <Link to={`/submissions/${submission.id}`}>View</Link>
                  {submission.status === "draft" && (
                    <>
                      <Link to={`/submissions/${submission.id}/edit`}>Edit</Link>
                      <Form
                        action={`/submissions/${submission.id}/delete`}
                        method="post"
                      >
                        <button type="submit">Delete</button>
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
