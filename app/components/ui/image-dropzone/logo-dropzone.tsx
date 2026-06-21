import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { MAX_ORGANIZATION_LOGO_BYTES } from "~/lib/submissions/validation";

import { imageAccept, rejectionMessage, type TKey } from "./image-dropzone-utils";
import * as styles from "./image-dropzone.css";

import type { SubmissionLogo } from "~/lib/submissions/types";

export function LogoDropzone({
  existingLogo = null,
  organizationName,
}: {
  existingLogo?: SubmissionLogo | null;
  organizationName: string;
}) {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [error, setError] = useState("");

  const clearLocalFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
  };

  useEffect(
    () => () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    },
    [previewUrl],
  );

  const { getInputProps, getRootProps, inputRef, isDragAccept, isDragReject } = useDropzone({
    accept: imageAccept,
    maxFiles: 1,
    maxSize: MAX_ORGANIZATION_LOGO_BYTES,
    multiple: false,
    onDropAccepted: ([accepted]) => {
      clearLocalFile();
      setFile(accepted);
      setPreviewUrl(URL.createObjectURL(accepted));
      setRemoveExisting(Boolean(existingLogo));
      setError("");
    },
    onDropRejected: (rejections) => {
      setError(rejectionMessage(rejections, "Could not add this image."));
    },
  });

  const visibleUrl = previewUrl ?? (!removeExisting ? existingLogo?.signedUrl : undefined);
  const hasImage = Boolean(visibleUrl);

  return (
    <div className={styles.field}>
      <span className={styles.label}>{t("Logo")}</span>
      <div
        {...getRootProps({
          className: [
            styles.compactDropzone,
            isDragAccept ? styles.active : "",
            isDragReject ? styles.rejected : "",
          ]
            .filter(Boolean)
            .join(" "),
        })}
      >
        <input
          {...getInputProps({
            "aria-label": t("Logo"),
            className: styles.hiddenInput,
            name: "logo",
          })}
        />
        {hasImage ? (
          <div className={styles.logoPreview}>
            <img
              src={visibleUrl}
              alt={t("{{name}} logo", {
                name: organizationName || t("Organization"),
              })}
            />
            <span className={styles.overlayAction}>
              <Icon name="upload" />
              {t("Replace logo")}
            </span>
          </div>
        ) : (
          <span className={styles.prompt}>
            <Icon name="upload" className={styles.icon} />
            <span className={styles.promptStrong}>{t("Drop logo or browse")}</span>
            <span>{t("JPEG, PNG or WebP up to 100 KB")}</span>
          </span>
        )}
      </div>
      {file || (!removeExisting && existingLogo) ? (
        <button
          type="button"
          className={styles.overlayAction}
          style={{ position: "static", justifySelf: "start" }}
          onClick={(event) => {
            event.stopPropagation();
            clearLocalFile();
            if (inputRef.current) {
              inputRef.current.value = "";
            }
            setRemoveExisting(Boolean(existingLogo));
            setError("");
          }}
        >
          <Icon name="x" />
          {t("Remove logo")}
        </button>
      ) : null}
      {removeExisting ? <input type="hidden" name="removeLogo" value="1" /> : null}
      {error ? (
        <p className={styles.error} role="alert">
          {t(error as TKey)}
        </p>
      ) : null}
    </div>
  );
}
