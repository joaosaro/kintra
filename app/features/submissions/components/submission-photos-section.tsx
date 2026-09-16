import { useTranslation } from "react-i18next";

import { PhotoDropzone } from "~/components/ui/image-dropzone";

import * as styles from "./submission-form.css";

import type { SubmissionPhoto } from "~/lib/submissions/types";

type SubmissionPhotosSectionProps = {
  isAuthenticated: boolean;
  onNewPhotosChange: (hasNewPhotos: boolean) => void;
  photos: SubmissionPhoto[];
};

export function SubmissionPhotosSection({
  isAuthenticated,
  onNewPhotosChange,
  photos,
}: SubmissionPhotosSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <span>04</span>
        <div>
          <h2>{t("Photos")}</h2>
          <p>
            {isAuthenticated
              ? t("Optional. Add up to two JPEG, PNG, or WebP images.")
              : t("Sign in after submitting if you want to manage photos or edits.")}
          </p>
        </div>
      </div>
      {isAuthenticated ? (
        <PhotoDropzone existingPhotos={photos} onNewMediaChange={onNewPhotosChange} />
      ) : null}
    </section>
  );
}
