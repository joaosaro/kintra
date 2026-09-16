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

  if (!isAuthenticated) {
    return null;
  }

  return (
    <section className={styles.rightsConfirmation}>
      <label>
        <input name="mediaRightsAccepted" type="checkbox" value="1" />
        <span>
          {t(
            "If I upload media, I confirm that I may share it, that identifiable people consented, and that no child appears without guardian consent. I grant Kintrae a non-exclusive licence to review, adapt, publish, attribute, and remove accepted media.",
          )}
        </span>
      </label>
      <p>
        {t("Required when adding a logo or photo.")}{" "}
        <Link to={localizedPath("/legal")}>{t("Read the media and takedown terms")}</Link>
      </p>
      {error ? <p className={styles.rightsError}>{t(error as TKey)}</p> : null}
    </section>
  );
}
