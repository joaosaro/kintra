import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, ButtonLink, IconButton } from "~/components/ui/button";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./ideas-list.css";

type Props = {
  onDismiss: () => void;
};

export function IdeasGuide({ onDismiss }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const steps = [
    {
      body: t(
        "Ideas are practical proposals from neighbours. They are not organizations yet, and they need people to get going.",
      ),
      icon: "search",
      title: t("Find an idea near you"),
    },
    {
      body: t(
        "Each idea says what it needs: people to attend, organize or volunteer, a space, or a skill. Choose one to join.",
      ),
      icon: "clipboard",
      title: t("Choose how you can help"),
    },
    {
      body: t(
        "People who join an idea can see each other and reply to the organizer's updates. Who joined is never shown publicly.",
      ),
      icon: "people",
      title: t("Meet the others who joined"),
    },
  ] as const;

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

  return (
    <dialog
      aria-labelledby="ideas-guide-title"
      className={styles.guide}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      ref={dialogRef}
    >
      <div className={styles.guideTop}>
        <h2 id="ideas-guide-title">{t("How Community Ideas work")}</h2>
        <IconButton aria-label={t("Close")} onClick={onDismiss} size="sm" variant="quiet">
          <Icon name="x" />
        </IconButton>
      </div>
      <p className={styles.guideIntro}>
        {t("A place to gather people around something that does not exist yet.")}
      </p>
      <ol className={styles.guideSteps}>
        {steps.map((step) => (
          <li key={step.icon}>
            <span aria-hidden="true" className={styles.guideIcon}>
              <Icon name={step.icon} />
            </span>
            <div>
              <strong>{step.title}</strong>
              <p>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className={styles.guideActions}>
        <Button onClick={onDismiss} variant="primary">
          {t("Browse ideas")}
        </Button>
        <ButtonLink leadingIcon={<Icon name="spark" />} to={localizedPath("/ideas/new")}>
          {t("Start an idea")}
        </ButtonLink>
      </div>
    </dialog>
  );
}
