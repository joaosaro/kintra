import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { categories } from "~/lib/organizations/fixtures";

import * as styles from "./review-queue.css";

import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";

function field(label: string, value: string | number | null | undefined) {
  return (
    <div className={styles.field}>
      <dt>{label}</dt>
      <dd>{value === null || value === undefined || value === "" ? "—" : value}</dd>
    </div>
  );
}

function SubmissionCard({
  submission,
  photos,
}: {
  submission: SubmissionRecord;
  photos: SubmissionPhoto[];
}) {
  const localizedPath = useLocalizedPath();
  const category = categories.find((c) => c.key === submission.category);
  const submittedAt = submission.submittedAt
    ? new Date(submission.submittedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h2 className={styles.cardTitle}>{submission.name || "Untitled"}</h2>
          <div className={styles.cardMeta}>
            <span>{category?.label ?? submission.category ?? "No category"}</span>
            <span>·</span>
            <span>{submission.city}</span>
            {submission.neighborhood && (
              <>
                <span>·</span>
                <span>{submission.neighborhood}</span>
              </>
            )}
            <span>·</span>
            <span>Submitted {submittedAt}</span>
            {submission.slug && (
              <>
                <span>·</span>
                <span className={styles.slug}>/{submission.slug}</span>
              </>
            )}
          </div>
        </div>
        <div className={styles.actions}>
          <Link to={localizedPath(`/review/${submission.id}/edit`)} className={styles.editBtn}>
            Edit
          </Link>
          <Form method="post">
            <input type="hidden" name="id" value={submission.id} />
            <button name="intent" value="reject" type="submit" className={styles.rejectBtn}>
              Reject
            </button>
          </Form>
          <Form method="post">
            <input type="hidden" name="id" value={submission.id} />
            <button name="intent" value="approve" type="submit" className={styles.approveBtn}>
              Approve
            </button>
          </Form>
        </div>
      </div>

      <dl className={styles.fields}>
        {field("Description", submission.description)}
        {field("Website", submission.websiteUrl)}
        {field("Contact email", submission.contactEmail)}
        {field("Address", submission.address)}
        {field("Location privacy", submission.locationVisibility?.replaceAll("_", " "))}
        {field(
          "Coordinates",
          submission.latitude !== null ? `${submission.latitude}, ${submission.longitude}` : null,
        )}
        {field("Relationship", submission.submitterRelationship)}
        {field("Source URL", submission.sourceUrl)}
        {field("Supporting note", submission.supportingNote)}
      </dl>

      {photos.length > 0 && (
        <div className={styles.photos}>
          {photos.map((photo) =>
            photo.signedUrl ? (
              <img
                key={photo.id}
                src={photo.signedUrl}
                alt={photo.originalName}
                className={styles.photo}
              />
            ) : null,
          )}
        </div>
      )}
    </article>
  );
}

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
