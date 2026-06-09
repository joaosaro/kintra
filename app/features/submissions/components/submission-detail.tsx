import { Form, Link } from "react-router";
import { SiteHeader } from "~/components/ui/site-header";
import { categories } from "~/lib/organizations/fixtures";
import type {
  SubmissionPhoto,
  SubmissionRecord,
} from "~/lib/submissions/types";
import { getSubmissionStatusLabel } from "~/lib/submissions/validation";
import * as styles from "./submissions.css";

function display(value: string | number | null | undefined) {
  return value === null || value === undefined || value === "" ? "Not added" : value;
}

export function SubmissionDetail({
  message,
  photos,
  submission,
}: {
  message?: string | null;
  photos: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const category = categories.find((item) => item.key === submission.category);

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <Link className={styles.back} to="/submissions">
          Back to my submissions
        </Link>
        {message && <p className={styles.notice}>{message}</p>}
        <header className={styles.detailHeader}>
          <div>
            <p className={styles.eyebrow}>
              {getSubmissionStatusLabel(submission.status)}
            </p>
            <h1>{submission.name || "Untitled draft"}</h1>
          </div>
          {submission.status === "draft" && (
            <div className={styles.rowActions}>
              <Link to={`/submissions/${submission.id}/edit`}>Edit draft</Link>
              <Form
                action={`/submissions/${submission.id}/delete`}
                method="post"
              >
                <button type="submit">Delete draft</button>
              </Form>
            </div>
          )}
        </header>

        <dl className={styles.details}>
          <div><dt>Description</dt><dd>{display(submission.description)}</dd></div>
          <div><dt>Category</dt><dd>{display(category?.label)}</dd></div>
          <div><dt>Neighborhood</dt><dd>{display(submission.neighborhood)}</dd></div>
          <div><dt>Address</dt><dd>{display(submission.address)}</dd></div>
          <div><dt>Location privacy</dt><dd>{display(submission.locationVisibility?.replaceAll("_", " "))}</dd></div>
          <div><dt>Coordinates</dt><dd>{submission.latitude === null ? "Not added" : `${submission.latitude}, ${submission.longitude}`}</dd></div>
          <div><dt>Contact email</dt><dd>{display(submission.contactEmail)}</dd></div>
          <div><dt>Website</dt><dd>{display(submission.websiteUrl)}</dd></div>
          <div><dt>Your relationship</dt><dd>{display(submission.submitterRelationship)}</dd></div>
          <div><dt>Source</dt><dd>{display(submission.sourceUrl)}</dd></div>
          <div><dt>Supporting note</dt><dd>{display(submission.supportingNote)}</dd></div>
        </dl>

        {photos.length > 0 && (
          <section className={styles.gallery}>
            <h2>Photos</h2>
            <div>
              {photos.map((photo) => (
                <figure key={photo.id}>
                  {photo.signedUrl && <img src={photo.signedUrl} alt="" />}
                  <figcaption>{photo.originalName}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
