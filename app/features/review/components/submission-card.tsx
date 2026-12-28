import { Form } from "react-router";

import { Button, ButtonLink } from "~/components/ui/button";
import { locationVisibilityLabels } from "~/features/organizations/components/location-visibility-labels";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./review-queue.css";

import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";

function field(label: string, value: string | number | null | undefined) {
  return (
    <div className={styles.field}>
      <dt>{label}</dt>
      <dd data-replay="mask">
        {value === null || value === undefined || value === "" ? "—" : value}
      </dd>
    </div>
  );
}

export function SubmissionCard({
  submission,
  photos,
}: {
  submission: SubmissionRecord;
  photos: SubmissionPhoto[];
}) {
  const localizedPath = useLocalizedPath();
  const categories = useCategories();
  const category = submission.category ? categories.label(submission.category) : null;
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
          <h2 className={styles.cardTitle} data-replay="mask">
            {submission.name || "Untitled"}
          </h2>
          <div className={styles.cardMeta} data-replay="mask">
            <span>{category ?? "No category"}</span>
            <span>·</span>
            <span>{submission.city}</span>
            {submission.neighborhood ? (
              <>
                <span>·</span>
                <span>{submission.neighborhood}</span>
              </>
            ) : null}
            <span>·</span>
            <span>Submitted {submittedAt}</span>
            {submission.slug ? (
              <>
                <span>·</span>
                <span className={styles.slug}>/{submission.slug}</span>
              </>
            ) : null}
          </div>
        </div>
        <div className={styles.actions}>
          <ButtonLink to={localizedPath(`/review/${submission.id}/edit`)}>Edit</ButtonLink>
          <Form method="post">
            <input type="hidden" name="id" value={submission.id} />
            <Button name="intent" value="reject" type="submit" variant="danger">
              Reject
            </Button>
          </Form>
          <Form method="post">
            <input type="hidden" name="id" value={submission.id} />
            <Button name="intent" value="approve" type="submit" variant="primary">
              Approve
            </Button>
          </Form>
        </div>
      </div>

      <dl className={styles.fields}>
        {field("Description", submission.description)}
        {field("Website", submission.websiteUrl)}
        {field("Contact email", submission.contactEmail)}
        {field("Address", submission.address)}
        {field(
          "Location privacy",
          submission.locationVisibility
            ? locationVisibilityLabels[submission.locationVisibility]
            : null,
        )}
        {field(
          "Coordinates",
          submission.latitude !== null ? `${submission.latitude}, ${submission.longitude}` : null,
        )}
        {field("Relationship", submission.submitterRelationship)}
        {field(
          "Ownership claim",
          submission.claimRequested
            ? "Requested. Approving opens a pending claim."
            : "Not requested",
        )}
        {field("Source URL", submission.sourceUrl)}
        {field("Supporting note", submission.supportingNote)}
      </dl>

      {photos.length > 0 && (
        <div className={styles.photos} data-replay="hide">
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
