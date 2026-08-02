import "maplibre-gl/dist/maplibre-gl.css";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link, useNavigation } from "react-router";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { LogoDropzone, PhotoDropzone } from "~/components/ui/image-dropzone";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities } from "~/lib/organizations/cities";
import {
  organizationLegalForms,
  organizationTypes,
  publicPositionStatuses,
  religiousAffiliationStatuses,
  type OrganizationLegalForm,
  type OrganizationType,
  type PublicPositionStatus,
  type ReligiousAffiliationStatus,
} from "~/lib/organizations/types";

import { AddressAutocomplete } from "./address-autocomplete";
import { CategoryCombobox } from "./category-combobox";
import { NeighborhoodCombobox } from "./neighborhood-combobox";
import * as styles from "./organization-edit-form.css";

import type { SubmissionLogo, SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;
type EditableSubmission = Omit<SubmissionRecord, "organizationType"> & {
  organizationType: OrganizationType | null;
};

const legalFormLabels: Record<OrganizationLegalForm, TKey> = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
};

const organizationTypeLabels: Record<OrganizationType, TKey> = {
  initiative: "Initiative",
  space: "Space",
};

const publicPositionStatusLabels: Record<PublicPositionStatus, TKey> = {
  neutral: "Neutral across major political alignments",
  unofficial_tendency: "Unofficial tendency",
  official_alignment: "Official alignment",
};

const religiousAffiliationStatusLabels: Record<ReligiousAffiliationStatus, TKey> = {
  non_religious: "No religious affiliation",
  faith_based: "Faith-based",
  official_affiliation: "Official religious affiliation",
};

export function OrganizationEditForm({
  canEditEntityType = true,
  canEditModeration = true,
  canManageMedia = true,
  cancelPath = "/review",
  errors = {},
  logo = null,
  photos = [],
  showSubmissionContext = true,
  submission,
}: {
  canEditEntityType?: boolean;
  canEditModeration?: boolean;
  canManageMedia?: boolean;
  cancelPath?: string;
  errors?: Partial<Record<string, string>>;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  showSubmissionContext?: boolean;
  submission: EditableSubmission;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const navigation = useNavigation();
  const [slug, setSlug] = useState(submission.slug ?? "");
  const [selectedCity, setSelectedCity] = useState(submission.city ?? "Lisbon");
  const isSaving = navigation.state !== "idle" && navigation.formData !== undefined;

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerMeta}>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <span
              className={submission.ownerUserId ? styles.ownerBadge : styles.kintraeBadge}
              title={
                submission.ownerUserId
                  ? t("This profile is managed by a verified organization representative.")
                  : t(
                      "This profile is maintained by Kintrae's community. Organization representatives can claim it.",
                    )
              }
            >
              {submission.ownerUserId ? t("Owned") : t("Kintrae managed")}
            </span>
          </div>
          <h1>{submission.name || t("Untitled submission")}</h1>
        </header>

        <Form
          aria-busy={isSaving}
          method="post"
          encType="multipart/form-data"
          className={styles.form}
        >
          {/* Curator fields */}
          {canEditModeration ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Publication settings")}</h2>
              <div className={styles.fields}>
                <Field
                  label={t("URL slug")}
                  hint={t("Used in the public URL: /organizations/{slug}")}
                  error={errors.slug}
                  after={
                    slug ? (
                      <span className={styles.slugPreview}>/organizations/{slug}</span>
                    ) : undefined
                  }
                >
                  <TextInput
                    type="text"
                    name="slug"
                    value={slug}
                    onChange={(e) =>
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                          .replace(/[^a-z0-9-]/g, ""),
                      )
                    }
                    placeholder="e.g. rizoma-cooperativa"
                  />
                </Field>
                <Field
                  label={t("Acronym")}
                  hint={t("Optional short name (e.g. CAIS, LxFactory)")}
                  error={errors.acronym}
                >
                  <TextInput
                    type="text"
                    name="acronym"
                    defaultValue={submission.acronym ?? ""}
                    placeholder={t("Optional")}
                  />
                </Field>
              </div>
            </section>
          ) : null}

          {/* Basic info */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("About the group")}</h2>
            <div className={styles.fields}>
              <div className={styles.identityRow}>
                <Field label={t("Organization name")} error={errors.name} required>
                  <TextInput type="text" name="name" defaultValue={submission.name} required />
                </Field>
                {canManageMedia ? (
                  <LogoDropzone existingLogo={logo} organizationName={submission.name} />
                ) : null}
              </div>
              <Field label={t("Description")} error={errors.description}>
                <TextArea name="description" rows={5} defaultValue={submission.description} />
              </Field>
              <Field label={t("Entrance criteria")} hint={t("Optional")}>
                <TextArea
                  name="entranceCriteria"
                  rows={4}
                  defaultValue={submission.entranceCriteria ?? ""}
                />
              </Field>
              <div className={styles.columns}>
                <Field
                  label={t("Legal form")}
                  hint={t("Optional")}
                  error={errors.organizationLegalForm}
                >
                  <Select
                    name="organizationLegalForm"
                    defaultValue={submission.organizationLegalForm ?? ""}
                  >
                    <option value="">{t("Select legal form")}</option>
                    {organizationLegalForms.map((legalForm) => (
                      <option key={legalForm} value={legalForm}>
                        {t(legalFormLabels[legalForm])}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("Entity type")} error={errors.organizationType} required>
                  {canEditEntityType ? (
                    <Select
                      name="organizationType"
                      defaultValue={submission.organizationType ?? ""}
                      required
                    >
                      {organizationTypes.map((organizationType) => (
                        <option key={organizationType} value={organizationType}>
                          {t(organizationTypeLabels[organizationType])}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <>
                      <input
                        type="hidden"
                        name="organizationType"
                        value={submission.organizationType ?? ""}
                      />
                      <TextInput
                        readOnly
                        value={
                          submission.organizationType
                            ? t(organizationTypeLabels[submission.organizationType])
                            : ""
                        }
                      />
                    </>
                  )}
                </Field>
              </div>
              <Field label={t("Categories")} error={errors.category}>
                <CategoryCombobox
                  initialSelected={[
                    ...(submission.category ? [submission.category] : []),
                    ...submission.categories,
                  ]}
                />
              </Field>
            </div>
          </section>

          {/* Location */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("Location")}</h2>
            <div className={styles.fields}>
              <Field label={t("City")}>
                <Select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  <option value="">{t("Not specified")}</option>
                  {cities.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Neighborhood")} error={errors.neighborhood}>
                <NeighborhoodCombobox city={selectedCity} initialValue={submission.neighborhood} />
              </Field>
              <AddressAutocomplete
                initialAddress={submission.address}
                initialLat={submission.latitude}
                initialLng={submission.longitude}
                latError={errors.latitude}
              />
              <Field
                label={t("Location visibility")}
                error={errors.locationVisibility ?? errors.location}
              >
                <div className={styles.radioGroup}>
                  <label>
                    <input
                      type="radio"
                      name="locationVisibility"
                      value=""
                      defaultChecked={!submission.locationVisibility}
                    />
                    {t("Not specified")}
                  </label>
                  {(["exact", "approximate", "neighborhood_only"] as const).map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="locationVisibility"
                        value={v}
                        defaultChecked={submission.locationVisibility === v}
                      />
                      {v.replaceAll("_", " ")}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </section>

          {/* Contact & context */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("Contact and context")}</h2>
            <div className={styles.fields}>
              <Field label={t("Contact email")} hint={t("Optional")} error={errors.contactEmail}>
                <TextInput
                  type="email"
                  name="contactEmail"
                  defaultValue={submission.contactEmail}
                />
              </Field>
              <Field label={t("Website")} error={errors.websiteUrl}>
                <TextInput
                  type="url"
                  name="websiteUrl"
                  defaultValue={submission.websiteUrl}
                  placeholder="https://"
                />
              </Field>
              {showSubmissionContext ? (
                <>
                  <Field label={t("Submitter relationship")} error={errors.submitterRelationship}>
                    <TextInput
                      type="text"
                      name="submitterRelationship"
                      defaultValue={submission.submitterRelationship}
                    />
                  </Field>
                  <Field label={t("Source URL")} error={errors.sourceUrl}>
                    <TextInput
                      type="url"
                      name="sourceUrl"
                      defaultValue={submission.sourceUrl ?? ""}
                      placeholder="https://"
                    />
                  </Field>
                  <Field label={t("Supporting note")} error={errors.evidence}>
                    <TextArea
                      name="supportingNote"
                      rows={4}
                      defaultValue={submission.supportingNote ?? ""}
                    />
                  </Field>
                </>
              ) : null}
            </div>
          </section>

          {/* Political alignment */}
          {canEditModeration ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Political alignment disclosure")}</h2>
              <div className={styles.fields}>
                <Field label={t("Political alignment disclosure")} hint={t("Optional")}>
                  <Select
                    name="publicPositionStatus"
                    defaultValue={submission.publicPositionStatus ?? ""}
                  >
                    <option value="">{t("Not specified")}</option>
                    {publicPositionStatuses.map((v) => (
                      <option key={v} value={v}>
                        {t(publicPositionStatusLabels[v])}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("Explanation")} hint={t("Optional")}>
                  <TextArea
                    name="publicPositionText"
                    rows={4}
                    defaultValue={submission.publicPositionText ?? ""}
                    placeholder={t(
                      "Explain the reasoning for this classification. Include public evidence, dates, and links where available. If the alignment is inferred, make clear it is not an official position.",
                    )}
                  />
                </Field>
              </div>
            </section>
          ) : null}

          {/* Religious affiliation */}
          {canEditModeration ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Religious affiliation disclosure")}</h2>
              <div className={styles.fields}>
                <Field label={t("Religious affiliation disclosure")} hint={t("Optional")}>
                  <Select
                    name="religiousAffiliationStatus"
                    defaultValue={submission.religiousAffiliationStatus ?? ""}
                  >
                    <option value="">{t("Not specified")}</option>
                    {religiousAffiliationStatuses.map((v) => (
                      <option key={v} value={v}>
                        {t(religiousAffiliationStatusLabels[v])}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("Explanation")} hint={t("Optional")}>
                  <TextArea
                    name="religiousAffiliationText"
                    rows={4}
                    defaultValue={submission.religiousAffiliationText ?? ""}
                    placeholder={t(
                      "Explain the reasoning for this religious affiliation classification. Include public evidence, dates, and links where available. If the affiliation is inferred, make clear it is not an official position.",
                    )}
                  />
                </Field>
              </div>
            </section>
          ) : null}

          {/* Photos */}
          {canManageMedia ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Photos")}</h2>
              <PhotoDropzone existingPhotos={photos} />
            </section>
          ) : null}

          <div className={styles.actions}>
            <Button aria-busy={isSaving} loading={isSaving} type="submit" variant="primary">
              {isSaving ? t("Saving...") : t("Save changes")}
            </Button>
            <Link
              aria-disabled={isSaving}
              className={styles.cancelLink}
              onClick={isSaving ? (event) => event.preventDefault() : undefined}
              tabIndex={isSaving ? -1 : undefined}
              to={localizedPath(cancelPath)}
            >
              {cancelPath === "/review" ? t("Back to review") : t("Back to profile")}
            </Link>
          </div>
          {errors.form ? (
            <Alert className={styles.errorMessage} tone="error">
              {errors.form}
            </Alert>
          ) : null}
        </Form>
      </main>
    </div>
  );
}
