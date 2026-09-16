import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useLocalizedPath } from "~/lib/i18n-react";

import { type TKey } from "./submission-form-options";
import * as styles from "./submission-form.css";

type Props = {
  error?: string;
  isAuthenticated: boolean;
};

export function MediaRightsConfirmation({ error, isAuthenticated }: Props) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (error) {
      sectionRef.current?.focus();
    }
  }, [error]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <section
      aria-labelledby="media-rights-heading"
      className={styles.rightsConfirmation}
      ref={sectionRef}
      tabIndex={-1}
    >
      <h2 id="media-rights-heading">{t("Before you submit images")}</h2>
      <label>
        <input
          aria-describedby={error ? "media-rights-help media-rights-error" : "media-rights-help"}
          name="mediaRightsAccepted"
          type="checkbox"
          value="1"
        />
        <span>
          {t(
            "I have the rights or permission to share these images and let Kintrae use them in the directory. Anyone clearly identifiable agreed to publication; for a child, I have permission from a parent or legal guardian.",
          )}
        </span>
      </label>
      <p id="media-rights-help">
        {t(
          "Kintrae may adapt accepted images to fit the directory, publish them or remove them later.",
        )}{" "}
        <Link to={localizedPath("/legal")}>{t("How Kintrae uses images")}</Link>
      </p>
      {error ? (
        <p className={styles.rightsError} id="media-rights-error" role="alert">
          {t(error as TKey)}
        </p>
      ) : null}
    </section>
  );
}
