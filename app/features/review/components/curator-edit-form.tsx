import "maplibre-gl/dist/maplibre-gl.css";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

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
  type OrganizationLegalForm,
  type OrganizationType,
  type PublicPositionStatus,
} from "~/lib/organizations/types";

import { AddressAutocomplete } from "./address-autocomplete";
import { CategoryCombobox } from "./category-combobox";
import * as styles from "./curator-edit-form.css";
import { NeighborhoodCombobox } from "./neighborhood-combobox";

import type { SubmissionLogo, SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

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
  none_disclosed: "None disclosed",
  unofficial_tendency: "Unofficial tendency",
  official_alignment: "Official alignment",
};

export function CuratorEditForm({
  canEditModeration = true,
  canManageMedia = true,
  cancelPath = "/review",
  errors = {},
  logo = null,
  photos = [],
  submission,
}: {
  canEditModeration?: boolean;
  canManageMedia?: boolean;
  cancelPath?: string;
  errors?: Partial<Record<string, string>>;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [slug, setSlug] = useState(submission.slug ?? "");
  const [selectedCity, setSelectedCity] = useState(submission.city ?? "Lisbon");

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerMeta}>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <span
              className={submission.ownerUserId ? styles.ownerBadge : styles.kintraBadge}
              title={
                submission.ownerUserId
                  ? t("This profile is managed by a verified organization representative.")
                  : t(
                      "This profile is maintained by Kintra's community. Organization representatives can claim it.",
                    )
              }
            >
              {submission.ownerUserId ? t("Owned") : t("Kintra managed")}
            </span>
          </div>
          <h1>{submission.name || t("Untitled submission")}</h1>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form ? <Alert tone="error">{errors.form}</Alert> : null}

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
                <div className={styles.fields}>
                  <Field label={t("Name (Portuguese)")} error={errors.name}>
                    <TextInput
                      type="text"
                      name="namePt"
                      defaultValue={submission.namePt}
                      lang="pt"
                    />
                  </Field>
                  <Field label={t("Name (English)")}>
                    <TextInput
                      type="text"
                      name="nameEn"
                      defaultValue={submission.nameEn}
                      lang="en"
                    />
                  </Field>
                </div>
                {canManageMedia ? (
                  <LogoDropzone existingLogo={logo} organizationName={submission.name} />
                ) : null}
              </div>
              <div className={styles.columns}>
                <Field label={t("Description (Portuguese)")} error={errors.description}>
                  <TextArea
                    name="descriptionPt"
                    rows={5}
                    defaultValue={submission.descriptionPt}
                    lang="pt"
                  />
                </Field>
                <Field label={t("Description (English)")}>
                  <TextArea
                    name="descriptionEn"
                    rows={5}
                    defaultValue={submission.descriptionEn}
                    lang="en"
                  />
                </Field>
              </div>
              <div className={styles.columns}>
                <Field label={t("Entrance criteria (Portuguese)")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaPt"
                    rows={4}
                    defaultValue={submission.entranceCriteriaPt ?? ""}
                    lang="pt"
                  />
                </Field>
                <Field label={t("Entrance criteria (English)")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaEn"
                    rows={4}
                    defaultValue={submission.entranceCriteriaEn ?? ""}
                    lang="en"
                  />
                </Field>
              </div>
              <div className={styles.columns}>
                <Field label={t("Legal form")} error={errors.organizationLegalForm} required>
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
                <Field
                  label={t("Entity type")}
                  hint={t("Optional")}
                  error={errors.organizationType}
                >
                  <Select name="organizationType" defaultValue={submission.organizationType ?? ""}>
                    <option value="">{t("Regular organization")}</option>
                    {organizationTypes.map((organizationType) => (
                      <option key={organizationType} value={organizationType}>
                        {t(organizationTypeLabels[organizationType])}
                      </option>
                    ))}
                  </Select>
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
            </div>
          </section>

          {/* Political alignment */}
          {canEditModeration ? (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Political alignment disclosure")}</h2>
              <div className={styles.fields}>
                <Field label={t("Political alignment disclosure")}>
                  <div className={styles.radioGroup}>
                    {publicPositionStatuses.map((v) => (
                      <label key={v}>
                        <input
                          type="radio"
                          name="publicPositionStatus"
                          value={v}
                          defaultChecked={submission.publicPositionStatus === v}
                        />
                        {t(publicPositionStatusLabels[v])}
                      </label>
                    ))}
                  </div>
                </Field>
                <Field label={t("Explanation (Portuguese)")} hint={t("Optional")}>
                  <TextArea
                    name="publicPositionTextPt"
                    rows={4}
                    defaultValue={submission.publicPositionTextPt ?? ""}
                    lang="pt"
                  />
                </Field>
                <Field label={t("Explanation (English)")} hint={t("Optional")}>
                  <TextArea
                    name="publicPositionTextEn"
                    rows={4}
                    defaultValue={submission.publicPositionTextEn ?? ""}
                    lang="en"
                    placeholder={t(
                      "Explain the reasoning for this classification. Include public evidence, dates, and links where available. If the alignment is inferred, make clear it is not an official position.",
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
            <Button type="submit" variant="primary">
              {t("Save changes")}
            </Button>
            <Link to={localizedPath(cancelPath)} className={styles.cancelLink}>
              {cancelPath === "/review" ? t("Back to review") : t("Back to profile")}
            </Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
