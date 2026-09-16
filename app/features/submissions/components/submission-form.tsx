import "maplibre-gl/dist/maplibre-gl.css";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { useLocalizedPath } from "~/lib/i18n-react";

import { MediaRightsConfirmation } from "./media-rights-confirmation";
import { SubmissionAboutSection } from "./submission-about-section";
import { SubmissionContactSection } from "./submission-contact-section";
import { SubmissionEntityTypeSection } from "./submission-entity-type-section";
import { type TKey } from "./submission-form-options";
import * as styles from "./submission-form.css";
import { SubmissionLocationSection } from "./submission-location-section";
import { SubmissionPhotosSection } from "./submission-photos-section";

import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";

const emptyValues: SubmissionFormValues = {
  address: "",
  category: "other",
  categories: [],
  city: "",
  contactEmail: "",
  description: "",
  entranceCriteria: null,
  latitude: null,
  locationVisibility: null,
  longitude: null,
  name: "",
  neighborhood: "",
  organizationLegalForm: null,
  organizationType: null,
  sourceUrl: null,
  submitterRelationship: "",
  supportingNote: null,
  websiteUrl: "",
};

type SubmissionFormProps = {
  errors?: SubmissionErrors;
  isAuthenticated?: boolean;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  retryLogoUpload?: boolean;
  submitted?: boolean;
  values?: SubmissionFormValues;
};

export function SubmissionForm({
  errors = {},
  isAuthenticated = true,
  logo = null,
  photos = [],
  retryLogoUpload = false,
  submitted = false,
  values = emptyValues,
}: SubmissionFormProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [selectedCity, setSelectedCity] = useState(values.city);

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Community knowledge")}</p>
          <h1 className={styles.title}>{t("Submit a community or initiative")}</h1>
          <p className={styles.description}>
            {t(
              "Share what you know. Every submission is reviewed before it can affect Kintrae's public listings.",
            )}
          </p>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {submitted ? (
            <Alert tone="success">{t("Thanks. Your contribution is now under review.")}</Alert>
          ) : null}
          {errors.form ? <Alert tone="error">{t(errors.form as TKey)}</Alert> : null}

          <SubmissionEntityTypeSection errors={errors} values={values} />
          <SubmissionAboutSection
            errors={errors}
            isAuthenticated={isAuthenticated}
            logo={logo}
            retryLogoUpload={retryLogoUpload}
            values={values}
          />
          <SubmissionLocationSection
            errors={errors}
            onCityChange={setSelectedCity}
            selectedCity={selectedCity}
            values={values}
          />
          <SubmissionContactSection
            errors={errors}
            isAuthenticated={isAuthenticated}
            values={values}
          />
          <SubmissionPhotosSection isAuthenticated={isAuthenticated} photos={photos} />
          <MediaRightsConfirmation error={errors.mediaRights} isAuthenticated={isAuthenticated} />
          <LegalLinks pages={["privacy", "terms", "cookies", "reporting"]} />

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {t("Submit for review")}
            </Button>
            <Link to={localizedPath(isAuthenticated ? "/submissions" : "/")}>{t("Cancel")}</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
