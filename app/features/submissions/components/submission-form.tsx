import "maplibre-gl/dist/maplibre-gl.css";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { SiteHeader } from "~/components/site-header";
import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { TextLink } from "~/components/ui/text-link";
import { useLocalizedPath } from "~/lib/i18n-react";
import { useHydrated } from "~/lib/utils/use-hydrated";

import { MediaRightsConfirmation } from "./media-rights-confirmation";
import { SubmissionAboutSection } from "./submission-about-section";
import { SubmissionContactSection } from "./submission-contact-section";
import { SubmissionEligibilityChecklist } from "./submission-eligibility-checklist";
import { SubmissionEntityTypeSection } from "./submission-entity-type-section";
import { type TKey } from "./submission-form-options";
import { firstStepWithError, stepIndex, submissionSteps } from "./submission-form-steps";
import * as styles from "./submission-form.css";
import { SubmissionLocationSection } from "./submission-location-section";
import { SubmissionPhotosSection } from "./submission-photos-section";
import { SubmissionStepper } from "./submission-stepper";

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
  claimRequested: false,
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

const noErrors: SubmissionErrors = {};
const lastStep = submissionSteps.length - 1;

type SubmissionFormProps = {
  errors?: SubmissionErrors;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  retryLogoUpload?: boolean;
  /** Show one section at a time with a progress indicator (needs JavaScript; falls back to one page). */
  stepped?: boolean;
  submitted?: boolean;
  values?: SubmissionFormValues;
};

function initialStep(errors: SubmissionErrors, retryLogoUpload: boolean) {
  const returned = retryLogoUpload || Object.keys(errors).length > 0;

  if (!returned) {
    return { current: 0, reached: 0 };
  }

  // After a server round trip every step has been seen; reopen the first one that needs attention.
  return {
    current: firstStepWithError(errors) ?? (retryLogoUpload ? stepIndex("about") : lastStep),
    reached: lastStep,
  };
}

function firstInvalidControl(container: HTMLElement | null) {
  const controls = container?.querySelectorAll<HTMLInputElement>("input, select, textarea") ?? [];

  return Array.from(controls).find((control) => !control.checkValidity()) ?? null;
}

export function SubmissionForm({
  errors = noErrors,
  logo = null,
  photos = [],
  retryLogoUpload = false,
  stepped: steppedProp = false,
  submitted = false,
  values = emptyValues,
}: SubmissionFormProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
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

  const hydrated = useHydrated();
  const stepped = steppedProp && hydrated;
  const [step, setStep] = useState(() => initialStep(errors, retryLogoUpload));
  const [stepSource, setStepSource] = useState({ errors, retryLogoUpload });
  const formRef = useRef<HTMLFormElement>(null);
  const stepperRef = useRef<HTMLDivElement>(null);
  const movedRef = useRef(false);

  // A new server response (errors or logo retry) picks the step again.
  if (stepSource.errors !== errors || stepSource.retryLogoUpload !== retryLogoUpload) {
    setStepSource({ errors, retryLogoUpload });
    setStep(initialStep(errors, retryLogoUpload));
  }

  const stepElement = (index: number) =>
    formRef.current?.querySelector<HTMLElement>(`[data-step="${index}"]`) ?? null;

  // Bring the new step into view and move focus to its heading, but not on first render.
  useEffect(() => {
    if (!stepped || !movedRef.current) {
      return;
    }
    movedRef.current = false;
    stepperRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    const heading = stepElement(step.current)?.querySelector<HTMLElement>("h2");

    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [step, stepped]);

  const goTo = (index: number) => {
    movedRef.current = true;
    setStep(({ reached }) => ({ current: index, reached: Math.max(reached, index) }));
  };

  const goNext = () => {
    const invalid = firstInvalidControl(stepElement(step.current));

    if (invalid) {
      invalid.reportValidity();

      return;
    }
    goTo(step.current + 1);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!stepped) {
      return;
    }

    if (step.current < lastStep) {
      // Enter in a field moves forward instead of submitting early.
      event.preventDefault();
      goNext();

      return;
    }
    const invalidStep = submissionSteps.findIndex((_, index) =>
      firstInvalidControl(stepElement(index)),
    );

    if (invalidStep !== -1) {
      event.preventDefault();
      goTo(invalidStep);
      window.requestAnimationFrame(() =>
        firstInvalidControl(stepElement(invalidStep))?.reportValidity(),
      );
    }
  };

  const stepProps = (index: number) => ({
    hidden: stepped && step.current !== index,
    "data-step": index,
  });

  const showMediaRights = hasNewLogo || hasNewPhotos || Boolean(errors.mediaRights);

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main className={styles.main}>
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
          className={stepped ? `${styles.form} ${styles.formStepped}` : styles.form}
          ref={formRef}
          noValidate={stepped}
          onSubmit={handleSubmit}
        >
          {submitted ? (
            <Alert tone="success">{t("Thanks. Your contribution is now under review.")}</Alert>
          ) : null}
          {errors.form ? <Alert tone="error">{t(errors.form as TKey)}</Alert> : null}

          {stepped ? (
            <div ref={stepperRef} className={styles.stepperAnchor}>
              <SubmissionStepper current={step.current} reached={step.reached} onSelect={goTo} />
            </div>
          ) : null}

          <div {...stepProps(stepIndex("criteria"))}>
            <SubmissionEligibilityChecklist />
          </div>
          <div {...stepProps(stepIndex("type"))}>
            <SubmissionEntityTypeSection errors={errors} values={values} />
          </div>
          <div {...stepProps(stepIndex("about"))}>
            <SubmissionAboutSection
              errors={errors}
              logo={logo}
              onNewLogoChange={handleNewLogoChange}
              retryLogoUpload={retryLogoUpload}
              values={values}
            />
          </div>
          <div {...stepProps(stepIndex("place"))}>
            <SubmissionLocationSection
              errors={errors}
              onCityChange={setSelectedCity}
              selectedCity={selectedCity}
              values={values}
            />
          </div>
          <div {...stepProps(stepIndex("contact"))}>
            <SubmissionContactSection errors={errors} values={values} />
          </div>
          <div {...stepProps(stepIndex("photos"))}>
            <SubmissionPhotosSection onNewPhotosChange={handleNewPhotosChange} photos={photos} />
            {showMediaRights ? <MediaRightsConfirmation error={errors.mediaRights} /> : null}
            <p className={styles.privacyNote}>
              {t("Nothing is published automatically. Kintrae reviews each contribution first.")}{" "}
              <TextLink to={localizedPath("/legal/privacy")}>
                {t("Read how Kintrae handles your data.")}
              </TextLink>
            </p>
          </div>

          <div className={styles.actions}>
            {stepped && step.current > 0 ? (
              <Button type="button" onClick={() => goTo(step.current - 1)}>
                {t("Back")}
              </Button>
            ) : null}
            {/* Distinct keys keep React from turning the clicked "Next" button into the submit
                button mid-click, which made the browser submit as soon as the last step opened. */}
            {stepped && step.current < lastStep ? (
              <Button key="next" type="button" variant="primary" onClick={goNext}>
                {t("Next: {{step}}", { step: t(submissionSteps[step.current + 1].label) })}
              </Button>
            ) : (
              <Button key="submit" type="submit" variant="primary">
                {t("Submit for review")}
              </Button>
            )}
            <Link to={localizedPath("/submissions")}>{t("Cancel")}</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
