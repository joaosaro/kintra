import { useTranslation } from "react-i18next";

import { PhotoDropzone } from "~/components/ui/image-dropzone";
import { profileCompletionFieldIds } from "~/features/organizations/components/profile-completion-field-ids";

import * as styles from "./organization-edit-form.css";

import type { OrganizationEditMedia } from "./organization-edit-form.types";

export function PhotoSection({ photos }: { photos: OrganizationEditMedia["photos"] }) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} id={profileCompletionFieldIds.photos}>
      <h2 className={styles.sectionTitle}>{t("Photos")}</h2>
      <PhotoDropzone existingPhotos={photos} />
    </section>
  );
}
