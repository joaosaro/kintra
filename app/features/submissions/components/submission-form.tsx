import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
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
  howToJoin: null,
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
  const loginPath = `${localizedPath("/login")}?next=${encodeURIComponent(localizedPath("/submissions/new"))}`;
  const [selectedCity, setSelectedCity] = useState(values.city);
  const [hasNewLogo, setHasNewLogo] = useState(false);
  const [hasNewPhotos, setHasNewPhotos] = useState(false);
  const handleNewLogoChange = useCallback((hasNewLogo: boolean) => setHasNewLogo(hasNewLogo), []);
  const handleNewPhotosChange = useCallback(
    (hasNewPhotos: boolean) => setHasNewPhotos(hasNewPhotos),
    [],
  );

  useEffect(() => {
    if (submitted) {
      void import("~/lib/analytics.client").then(({ track }) => track("organization_submitted"));
    }
  }, [submitted]);

  const showMediaRights =
    isAuthenticated && (hasNewLogo || hasNewPhotos || Boolean(errors.mediaRights));

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
        {isAuthenticated ? null : (
          <Alert className={styles.signInNotice} tone="warning">
            <Trans
              components={{ login: <Link className={styles.signInLink} to={loginPath} /> }}
              i18nKey="You need to <login>sign in</login> to submit a community."
            />
          </Alert>
        )}
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Community knowledge")}</p>
          <h1 className={styles.title}>{t("Submit a community")}</h1>
          <p className={styles.description}>
            {t(
              "Share what you know. Every submission is reviewed before it can affect Kintrae's public listings.",
            )}
          </p>
        </header>

        <Form
          method="post"
          encType="multipart/form-data"
          className={isAuthenticated ? styles.form : `${styles.form} ${styles.formLocked}`}
          inert={!isAuthenticated}
        >
          {submitted ? (
            <Alert tone="success">{t("Thanks. Your contribution is now under review.")}</Alert>
          ) : null}
          {errors.form ? <Alert tone="error">{t(errors.form as TKey)}</Alert> : null}

          <SubmissionEntityTypeSection errors={errors} values={values} />
          <SubmissionAboutSection
            errors={errors}
            isAuthenticated={isAuthenticated}
            logo={logo}
            onNewLogoChange={handleNewLogoChange}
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
          <SubmissionPhotosSection
            isAuthenticated={isAuthenticated}
            onNewPhotosChange={handleNewPhotosChange}
            photos={photos}
          />
          {showMediaRights ? (
            <MediaRightsConfirmation error={errors.mediaRights} isAuthenticated={isAuthenticated} />
          ) : null}
          <p className={styles.privacyNote}>
            {t("Nothing is published automatically. Kintrae reviews each contribution first.")}{" "}
            <Link to={localizedPath("/legal/privacy")}>
              {t("Read how Kintrae handles your data.")}
            </Link>
          </p>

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
