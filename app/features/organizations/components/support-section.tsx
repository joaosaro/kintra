import { useTranslation } from "react-i18next";

import * as styles from "./organization-profile.css";
import { SupportEditor } from "./support-editor";

import type { EditableProfileSectionProps } from "./organization-profile.types";

export function SupportSection({
  canEditProfile,
  organization,
  text,
}: EditableProfileSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} id="support">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>{t("How to join")}</h2>
        {canEditProfile ? <SupportEditor organization={organization} /> : null}
      </div>
      {text ? <p className={styles.textBlock}>{text}</p> : null}
    </section>
  );
}
