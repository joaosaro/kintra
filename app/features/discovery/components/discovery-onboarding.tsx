import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, IconButton } from "~/components/ui/button";

import { DiscoveryOnboardingIllustration } from "./discovery-onboarding-illustration";
import * as styles from "./discovery-onboarding.css";

type DiscoveryOnboardingProps = {
  onDismiss: () => void;
};

const LAST_STEP = 2;

export function DiscoveryOnboarding({ onDismiss }: DiscoveryOnboardingProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const steps = [
    {
      eyebrow: t("Open the city"),
      title: t("Meet the city through its communities"),
      body: t(
        "Pins become people, spaces, and causes. Tap the map or the list to see who is active in each neighborhood.",
      ),
    },
    {
      eyebrow: t("Follow your curiosity"),
      title: t("Turn a big city into a short walk"),
      body: t(
        "Search a topic, choose a place, or add filters. Kintrae keeps the map focused on communities that fit the moment.",
      ),
    },
    {
      eyebrow: t("Take part"),
      title: t("Join, explore, and help the map grow"),
      body: t(
        "Join communities, explore new ideas, or help add existing spaces and initiatives so others can find them too.",
      ),
    },
  ];
  const currentStep = steps[step];

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog?.open) {
      dialog?.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onDismiss();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Escape") {
      return;
    }

    event.preventDefault();
    onDismiss();
  }

  function handleNext() {
    if (step === LAST_STEP) {
      onDismiss();

      return;
    }

    setStep((current) => current + 1);
  }

  return (
    <dialog
      aria-labelledby="discovery-onboarding-title"
      aria-describedby="discovery-onboarding-description"
      className={styles.dialog}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
      ref={dialogRef}
    >
      <div className={styles.dialogGrid}>
        <div className={styles.illustration} data-step={step}>
          <div className={styles.brandMark}>
            <span className={styles.brandDot} />
            {t("Kintrae neighborhood guide")}
          </div>
          <DiscoveryOnboardingIllustration step={step} />
          <p className={styles.illustrationCaption}>{t("Reviewed records, real places")}</p>
        </div>

        <div className={styles.content}>
          <div className={styles.topRow}>
            <p className={styles.progressLabel} aria-live="polite">
              {t("{{current}} of {{total}}", { current: step + 1, total: steps.length })}
            </p>
            <IconButton
              aria-label={t("Close introduction")}
              onClick={onDismiss}
              size="sm"
              variant="quiet"
            >
              <Icon name="x" />
            </IconButton>
          </div>

          <div className={styles.progress} aria-hidden="true">
            {steps.map((item, index) => (
              <span
                className={index <= step ? styles.progressActive : styles.progressInactive}
                key={item.eyebrow}
              />
            ))}
          </div>

          <div className={styles.copy} key={currentStep.eyebrow}>
            <p className={styles.eyebrow}>{currentStep.eyebrow}</p>
            <h2 id="discovery-onboarding-title">{currentStep.title}</h2>
            <p id="discovery-onboarding-description">{currentStep.body}</p>
          </div>

          <div className={styles.actions}>
            <Button onClick={onDismiss} size="sm" variant="quiet">
              {t("Skip introduction")}
            </Button>
            <div className={styles.stepActions}>
              {step > 0 ? (
                <Button onClick={() => setStep((current) => current - 1)} size="sm">
                  {t("Back")}
                </Button>
              ) : null}
              <Button
                onClick={handleNext}
                size="sm"
                trailingIcon={step < LAST_STEP ? <Icon name="arrow-right" /> : undefined}
                variant="primary"
              >
                {step === LAST_STEP ? t("Explore the map") : t("Next")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
