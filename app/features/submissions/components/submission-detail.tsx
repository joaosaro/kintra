import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import { locationVisibilityLabels } from "~/features/organizations/components/location-visibility-labels";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getSubmissionStatusLabel } from "~/lib/submissions/validation";

import * as styles from "./submissions.css";

import type { SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

const legalFormLabels = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
} as const;

const organizationTypeLabels = {
  initiative: "No fixed space",
  space: "Has a space",
} as const;

export function SubmissionDetail({
  message,
  photos,
  submission,
}: {
  message?: string | null;
  photos: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const categories = useCategories();
  const category = submission.category ? categories.label(submission.category) : null;

  function display(value: string | number | null | undefined) {
    return value === null || value === undefined || value === "" ? t("Not added") : value;
  }

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <Link className={styles.back} to={localizedPath("/submissions")}>
          {t("Back to my submissions")}
        </Link>
        {message ? <p className={styles.notice}>{message}</p> : null}
        <header className={styles.detailHeader}>
          <div>
            <p className={styles.eyebrow}>
              {t(getSubmissionStatusLabel(submission.status) as TKey)}
            </p>
            <h1 data-replay="mask">{submission.name || t("Untitled submission")}</h1>
          </div>
          {submission.status === "pending_review" && (
            <div className={styles.rowActions}>
              <ButtonLink size="sm" to={localizedPath(`/submissions/${submission.id}/edit`)}>
                {t("Edit submission")}
              </ButtonLink>
              <Form action={localizedPath(`/submissions/${submission.id}/delete`)} method="post">
                <Button size="sm" type="submit" variant="danger">
                  {t("Delete submission")}
                </Button>
              </Form>
            </div>
          )}
        </header>

        <dl className={styles.details}>
          <div>
            <dt>{t("Description")}</dt>
            <dd data-replay="mask">{display(submission.description)}</dd>
          </div>
          <div>
            <dt>{t("How to join")}</dt>
            <dd data-replay="mask">{display(submission.howToJoin)}</dd>
          </div>
          <div>
            <dt>{t("Entrance criteria")}</dt>
            <dd data-replay="mask">{display(submission.entranceCriteria)}</dd>
          </div>
          <div>
            <dt>{t("Category")}</dt>
            <dd data-replay="mask">{display(category)}</dd>
          </div>
          <div>
            <dt>{t("Legal form")}</dt>
            <dd data-replay="mask">
              {display(
                submission.organizationLegalForm
                  ? t(legalFormLabels[submission.organizationLegalForm] as TKey)
                  : null,
              )}
            </dd>
          </div>
          <div>
            <dt>{t("Entity type")}</dt>
            <dd data-replay="mask">
              {display(
                submission.organizationType
                  ? t(organizationTypeLabels[submission.organizationType] as TKey)
                  : null,
              )}
            </dd>
          </div>
          <div>
            <dt>{t("Neighborhood")}</dt>
            <dd data-replay="mask">{display(submission.neighborhood)}</dd>
          </div>
          <div>
            <dt>{t("Address")}</dt>
            <dd data-replay="mask">{display(submission.address)}</dd>
          </div>
          <div>
            <dt>{t("Location privacy")}</dt>
            <dd data-replay="mask">
              {display(
                submission.locationVisibility
                  ? t(locationVisibilityLabels[submission.locationVisibility])
                  : null,
              )}
            </dd>
          </div>
          <div>
            <dt>{t("Coordinates")}</dt>
            <dd data-replay="mask">
              {submission.latitude === null
                ? t("Not added")
                : `${submission.latitude}, ${submission.longitude}`}
            </dd>
          </div>
          <div>
            <dt>{t("Contact email")}</dt>
            <dd data-replay="mask">{display(submission.contactEmail)}</dd>
          </div>
          <div>
            <dt>{t("Website")}</dt>
            <dd data-replay="mask">{display(submission.websiteUrl)}</dd>
          </div>
          <div>
            <dt>{t("Your relationship")}</dt>
            <dd data-replay="mask">{display(submission.submitterRelationship)}</dd>
          </div>
          <div>
            <dt>{t("Source")}</dt>
            <dd data-replay="mask">{display(submission.sourceUrl)}</dd>
          </div>
          <div>
            <dt>{t("Supporting note")}</dt>
            <dd data-replay="mask">{display(submission.supportingNote)}</dd>
          </div>
        </dl>

        {photos.length > 0 && (
          <section className={styles.gallery} data-replay="hide">
            <h2>{t("Photos")}</h2>
            <div>
              {photos.map((photo) => (
                <figure key={photo.id}>
                  {photo.signedUrl ? <img src={photo.signedUrl} alt="" /> : null}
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
