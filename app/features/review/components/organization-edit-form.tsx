import "maplibre-gl/dist/maplibre-gl.css";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, useNavigation } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button, ButtonLink } from "~/components/ui/button";
import { OrganizationContactFields } from "~/features/organizations/components/organization-contact-fields";
import { ProfileCompletionCard } from "~/features/organizations/components/profile-completion-card";
import { profileCompletionFieldIds } from "~/features/organizations/components/profile-completion-field-ids";
import { useLiveProfileCompletion } from "~/features/organizations/components/use-live-profile-completion";
import { useLocalizedPath } from "~/lib/i18n-react";

import { ModerationDisclosureSections } from "./moderation-disclosure-sections";
import * as styles from "./organization-edit-form.css";
import { OrganizationIdentitySection } from "./organization-identity-section";
import { OrganizationLocationSection } from "./organization-location-section";
import { PhotoSection } from "./photo-section";
import { PublicationSettingsSection } from "./publication-settings-section";

import type {
  EditableSubmission,
  OrganizationEditErrors,
  OrganizationEditMedia,
} from "./organization-edit-form.types";

type OrganizationEditFormProps = {
  /** Owners and curators can set the political and religious disclosures. */
  canEditDisclosures?: boolean;
  canEditEntityType?: boolean;
  canEditModeration?: boolean;
  /** Curator-only link to disable (archive) the organization. */
  disablePath?: string;
  canManageMedia?: boolean;
  cancelPath?: string;
  errors?: OrganizationEditErrors;
  logo?: OrganizationEditMedia["logo"];
  photos?: OrganizationEditMedia["photos"];
  showSubmissionContext?: boolean;
  submission: EditableSubmission;
};

export function OrganizationEditForm({
  canEditEntityType = true,
  canEditModeration = true,
  disablePath,
  canEditDisclosures = canEditModeration,
  canManageMedia = true,
  cancelPath = "/review",
  errors = {},
  logo = null,
  photos = [],
  showSubmissionContext = true,
  submission,
}: OrganizationEditFormProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const navigation = useNavigation();
  const [slug, setSlug] = useState(submission.slug ?? "");
  const [selectedCity, setSelectedCity] = useState(submission.city ?? "Lisbon");
  const isSaving = navigation.state !== "idle" && navigation.formData !== undefined;
  const { completion, formProps } = useLiveProfileCompletion(
    {
      city: submission.city,
      contactEmail: submission.contactEmail,
      description: submission.description,
      entranceCriteria: submission.entranceCriteria,
      howToJoin: submission.howToJoin,
      publicPositionStatus: submission.publicPositionStatus,
      religiousAffiliationStatus: submission.religiousAffiliationStatus,
      websiteUrl: submission.websiteUrl,
    },
    {
      canAddLogo: canManageMedia,
      canEditDisclosures,
      hasLogo: Boolean(logo),
      photoCount: photos.length,
    },
  );
  // A profile that opens complete has nothing to nudge; keep the bar for
  // anyone who reaches 100% here or drops below it while editing.
  const [openedComplete] = useState(completion.percent === 100);
  const showCompletion = !openedComplete || completion.percent < 100;

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerMeta}>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <span
              className={submission.hasRepresentative ? styles.ownerBadge : styles.kintraeBadge}
              title={
                submission.hasRepresentative
                  ? t("This profile is managed by a verified organization representative.")
                  : t(
                      "This profile is maintained by Kintrae's community. Organization representatives can claim it.",
                    )
              }
            >
              {submission.hasRepresentative
                ? t("Managed by the organization")
                : t("Kintrae managed")}
            </span>
          </div>
          <h1 data-replay="mask">{submission.name || t("Untitled submission")}</h1>
        </header>

        <Form
          aria-busy={isSaving}
          method="post"
          encType="multipart/form-data"
          className={styles.form}
          {...formProps}
        >
          {canEditModeration ? (
            <PublicationSettingsSection
              acronym={submission.acronym}
              errors={errors}
              onSlugChange={setSlug}
              slug={slug}
            />
          ) : null}

          <OrganizationIdentitySection
            canEditEntityType={canEditEntityType}
            canManageMedia={canManageMedia}
            errors={errors}
            logo={logo}
            submission={submission}
          />

          <OrganizationLocationSection
            errors={errors}
            onCityChange={setSelectedCity}
            selectedCity={selectedCity}
            submission={submission}
          />

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("Contact and context")}</h2>
            <div className={styles.fields}>
              <OrganizationContactFields
                errors={{
                  contactEmail: errors.contactEmail,
                  evidence: errors.evidence,
                  sourceUrl: errors.sourceUrl,
                  submitterRelationship: errors.submitterRelationship,
                  websiteUrl: errors.websiteUrl,
                }}
                showSubmissionContext={showSubmissionContext}
                values={submission}
              />
            </div>
          </section>

          {canEditDisclosures ? (
            <ModerationDisclosureSections
              audience={canEditModeration ? "curator" : "owner"}
              submission={submission}
            />
          ) : null}
          {canManageMedia ? <PhotoSection photos={photos} /> : null}

          <div className={styles.actions}>
            <Button aria-busy={isSaving} loading={isSaving} type="submit" variant="primary">
              {isSaving ? t("Saving...") : t("Save changes")}
            </Button>
            <ButtonLink disabled={isSaving} to={localizedPath(cancelPath)} variant="secondary">
              {cancelPath === "/review" ? t("Back to review") : t("Back to profile")}
            </ButtonLink>
          </div>
          {errors.form ? (
            <Alert className={styles.errorMessage} tone="error">
              {errors.form}
            </Alert>
          ) : null}
        </Form>

        {disablePath ? (
          <section className={styles.dangerZone} aria-labelledby="disable-organization-heading">
            <div>
              <h2 id="disable-organization-heading">{t("Disable organization")}</h2>
              <p>
                {t(
                  "Hide it from Kintrae without deleting anything. You will be asked for a reason.",
                )}
              </p>
            </div>
            <ButtonLink to={localizedPath(disablePath)} variant="danger">
              {t("Disable…")}
            </ButtonLink>
          </section>
        ) : null}

        {showCompletion ? (
          <ProfileCompletionCard completion={completion} fieldIds={profileCompletionFieldIds} />
        ) : null}
      </main>
    </div>
  );
}
