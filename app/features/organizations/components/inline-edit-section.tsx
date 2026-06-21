import { useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";

import { Icon } from "~/components/icons";

import * as styles from "./organization-profile.css";

import type { InlineEditIntent } from "./organization-profile-data";

export function InlineEditSection({
  buttonLabel,
  children,
  intent,
  title,
}: {
  buttonLabel?: string;
  children: ReactNode;
  intent: InlineEditIntent;
  title: string;
}) {
  const { t } = useTranslation();
  const fetcher = useFetcher<{ error?: string; ok?: boolean }>();
  const [isEditing, setIsEditing] = useState(false);
  const isSubmitting = fetcher.state !== "idle";

  useEffect(() => {
    if (!fetcher.data?.ok) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setIsEditing(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetcher.data]);

  if (!isEditing) {
    return (
      <button className={styles.inlineEditButton} type="button" onClick={() => setIsEditing(true)}>
        {buttonLabel ?? t("Edit")}
      </button>
    );
  }

  return (
    <fetcher.Form method="post" className={styles.inlineForm}>
      <input type="hidden" name="intent" value={intent} />
      <div className={styles.inlineFormHeader}>
        <h3>{title}</h3>
        <button
          aria-label={t("Close")}
          className={styles.inlineIconButton}
          type="button"
          onClick={() => setIsEditing(false)}
        >
          <Icon name="x" />
        </button>
      </div>
      <div className={styles.inlineFields}>{children}</div>
      {fetcher.data?.error ? (
        <p className={styles.inlineError}>{t("Could not save changes.")}</p>
      ) : null}
      <div className={styles.inlineActions}>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("Saving...") : t("Save changes")}
        </button>
        <button type="button" onClick={() => setIsEditing(false)} disabled={isSubmitting}>
          {t("Cancel")}
        </button>
      </div>
    </fetcher.Form>
  );
}
