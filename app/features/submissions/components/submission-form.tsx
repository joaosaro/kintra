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
  type OrganizationLegalForm,
  type OrganizationType,
} from "~/lib/organizations/types";

import { AddressAutocomplete } from "./address-autocomplete";
import { CategoryCombobox } from "./category-combobox";
import { ErrorText } from "./error-text";
import { NeighborhoodCombobox } from "./neighborhood-combobox";
import * as styles from "./submission-form.css";

import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";
import type en from "~/locales/en";

const emptyValues: SubmissionFormValues = {
  address: "",
  category: null,
  categories: [],
  city: "Lisbon",
  contactEmail: "",
  description: "",
  descriptionEn: "",
  descriptionPt: "",
  entranceCriteria: null,
  entranceCriteriaEn: null,
  entranceCriteriaPt: null,
  latitude: null,
  locationVisibility: null,
  longitude: null,
  name: "",
  nameEn: "",
  namePt: "",
  neighborhood: "",
  organizationLegalForm: null,
  organizationType: null,
  sourceUrl: null,
  submitterRelationship: "",
  supportingNote: null,
  websiteUrl: "",
};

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

export function SubmissionForm({
  errors = {},
  logo = null,
  photos = [],
  values = emptyValues,
}: {
  errors?: SubmissionErrors;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  values?: SubmissionFormValues;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [selectedCity, setSelectedCity] = useState(values.city ?? "Lisbon");

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Community knowledge")}</p>
          <h1 className={styles.title}>{t("Submit a community group or initiative")}</h1>
          <p className={styles.description}>
            {t(
              "Share what you know. Every submission is reviewed before it can affect Kintra's public listings.",
            )}
          </p>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form ? <Alert tone="error">{t(errors.form as TKey)}</Alert> : null}

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>00</span>
              <div>
                <h2>{t("What are you submitting?")}</h2>
                <p>{t("Choose the option that best describes it.")}</p>
              </div>
            </div>
            <fieldset className={styles.entityTypeFieldset}>
              <legend>
                {t("Entity type")}{" "}
                <span className={styles.requiredIndicator} aria-hidden="true">
                  *
                </span>
              </legend>
              <p className={styles.entityTypeDescription}>
                {t(
                  "Space: centered on a permanent venue, such as a cultural association or cooperative bookstore. Initiative: not defined by one venue, such as a mutual-aid network or regular board game community.",
                )}
              </p>
              <div className={styles.entityTypeOptions}>
                {organizationTypes.map((organizationType) => (
                  <label key={organizationType}>
                    <input
                      type="radio"
                      name="organizationType"
                      value={organizationType}
                      defaultChecked={values.organizationType === organizationType}
                      required
                    />
                    {t(organizationTypeLabels[organizationType])}
                  </label>
                ))}
              </div>
              <ErrorText>{errors.organizationType}</ErrorText>
            </fieldset>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              <div>
                <h2>{t("About the group")}</h2>
                <p>{t("Basic information people will use to understand it.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <div className={styles.identityRow}>
                <div className={styles.localizedFields}>
                  <Field
                    label={t("Name (Portuguese)")}
                    error={errors.name ? t(errors.name as TKey) : undefined}
                  >
                    <TextInput name="namePt" defaultValue={values.namePt} lang="pt" />
                  </Field>
                  <Field label={t("Name (English)")}>
                    <TextInput name="nameEn" defaultValue={values.nameEn} lang="en" />
                  </Field>
                </div>
                <LogoDropzone existingLogo={logo} organizationName={values.name} />
              </div>
              <div className={styles.localizedFields}>
                <Field
                  label={t("Description (Portuguese)")}
                  error={errors.description ? t(errors.description as TKey) : undefined}
                >
                  <TextArea
                    name="descriptionPt"
                    rows={6}
                    defaultValue={values.descriptionPt}
                    lang="pt"
                  />
                </Field>
                <Field label={t("Description (English)")}>
                  <TextArea
                    name="descriptionEn"
                    rows={6}
                    defaultValue={values.descriptionEn}
                    lang="en"
                  />
                </Field>
              </div>
              <div className={styles.localizedFields}>
                <Field label={t("Entrance criteria (Portuguese)")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaPt"
                    rows={4}
                    defaultValue={values.entranceCriteriaPt ?? ""}
                    lang="pt"
                  />
                </Field>
                <Field label={t("Entrance criteria (English)")} hint={t("Optional")}>
                  <TextArea
                    name="entranceCriteriaEn"
                    rows={4}
                    defaultValue={values.entranceCriteriaEn ?? ""}
                    lang="en"
                  />
                </Field>
              </div>
              <Field
                label={t("Legal form")}
                error={
                  errors.organizationLegalForm ? t(errors.organizationLegalForm as TKey) : undefined
                }
                required
              >
                <Select
                  name="organizationLegalForm"
                  defaultValue={values.organizationLegalForm ?? ""}
                >
                  <option value="">{t("Select legal form")}</option>
                  {organizationLegalForms.map((legalForm) => (
                    <option key={legalForm} value={legalForm}>
                      {t(legalFormLabels[legalForm])}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>
                  {t("Category")}{" "}
                  <span className={styles.requiredIndicator} aria-hidden="true">
                    *
                  </span>
                </span>
                <span className={styles.fieldHint}>
                  {t("You can select or add multiple categories.")}
                </span>
                <CategoryCombobox
                  initialSelected={[
                    ...(values.category ? [values.category] : []),
                    ...values.categories,
                  ]}
                />
                <ErrorText>{errors.category}</ErrorText>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>02</span>
              <div>
                <h2>{t("Place and privacy")}</h2>
                <p>{t("Choose how precisely the location may eventually be shown.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <Field label={t("City")}>
                <Select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((city) => (
                    <option key={city.key} value={city.key}>
                      {city.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>
                  {t("Neighborhood")}{" "}
                  <span className={styles.requiredIndicator} aria-hidden="true">
                    *
                  </span>
                </span>
                <NeighborhoodCombobox city={selectedCity} initialValue={values.neighborhood} />
                <ErrorText>{errors.neighborhood}</ErrorText>
              </div>
              <AddressAutocomplete
                initialAddress={values.address}
                initialLat={values.latitude}
                initialLng={values.longitude}
                latError={errors.latitude}
              />
              <fieldset className={styles.fieldset}>
                <legend>
                  {t("Location privacy")}{" "}
                  <span className={styles.requiredIndicator} aria-hidden="true">
                    *
                  </span>
                </legend>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="exact"
                    defaultChecked={values.locationVisibility === "exact"}
                  />
                  {t("Exact address")}
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="approximate"
                    defaultChecked={values.locationVisibility === "approximate"}
                  />
                  {t("Approximate location")}
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="neighborhood_only"
                    defaultChecked={values.locationVisibility === "neighborhood_only"}
                  />
                  {t("Neighborhood only")}
                </label>
                <ErrorText>{errors.locationVisibility ?? errors.location}</ErrorText>
              </fieldset>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>03</span>
              <div>
                <h2>{t("Contact and context")}</h2>
                <p>{t("Help reviewers verify the information.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <Field
                label={t("Contact email")}
                hint={t("Optional")}
                error={errors.contactEmail ? t(errors.contactEmail as TKey) : undefined}
              >
                <TextInput name="contactEmail" type="email" defaultValue={values.contactEmail} />
              </Field>
              <Field
                label={t("Website")}
                hint={t("Optional")}
                error={errors.websiteUrl ? t(errors.websiteUrl as TKey) : undefined}
              >
                <TextInput
                  name="websiteUrl"
                  type="url"
                  placeholder="https://"
                  defaultValue={values.websiteUrl}
                />
              </Field>
              <Field
                label={t("Your relationship to this group or initiative")}
                error={
                  errors.submitterRelationship ? t(errors.submitterRelationship as TKey) : undefined
                }
                required
              >
                <TextInput
                  name="submitterRelationship"
                  defaultValue={values.submitterRelationship}
                />
              </Field>
              <fieldset className={styles.sourceFieldset}>
                <legend>
                  {t("Add a source URL or a supporting note.")}{" "}
                  <span className={styles.requiredIndicator} aria-hidden="true">
                    *
                  </span>
                </legend>
                <Field
                  label={t("Source URL")}
                  error={errors.sourceUrl ? t(errors.sourceUrl as TKey) : undefined}
                >
                  <TextInput
                    name="sourceUrl"
                    type="url"
                    placeholder="https://"
                    defaultValue={values.sourceUrl ?? ""}
                  />
                </Field>
                <Field
                  label={t("Supporting note")}
                  error={errors.evidence ? t(errors.evidence as TKey) : undefined}
                >
                  <TextArea
                    name="supportingNote"
                    rows={4}
                    defaultValue={values.supportingNote ?? ""}
                  />
                </Field>
              </fieldset>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>04</span>
              <div>
                <h2>{t("Photos")}</h2>
                <p>{t("Optional. Add up to two JPEG, PNG, or WebP images.")}</p>
              </div>
            </div>
            <PhotoDropzone existingPhotos={photos} />
          </section>

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {t("Submit for review")}
            </Button>
            <Link to={localizedPath("/submissions")}>{t("Cancel")}</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
