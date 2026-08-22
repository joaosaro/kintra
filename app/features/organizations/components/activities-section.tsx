import { useTranslation } from "react-i18next";

import { ActivitiesEditor } from "./activities-editor";
import * as styles from "./organization-profile.css";

import type { EditableProfileSectionProps } from "./organization-profile.types";

export function ActivitiesSection({
  canEditProfile,
  organization,
  text,
}: EditableProfileSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} id="activities">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>{t("Featured activities")}</h2>
        {canEditProfile ? <ActivitiesEditor organization={organization} /> : null}
      </div>
      {text ? (
        <p className={styles.textBlock}>{text}</p>
      ) : (
        <p className={styles.body}>No activities shared on Kintrae yet.</p>
      )}
    </section>
  );
}
