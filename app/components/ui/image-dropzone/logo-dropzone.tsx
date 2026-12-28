import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { MAX_ORGANIZATION_LOGO_BYTES } from "~/lib/submissions/validation";

import { imageAccept, rejectionMessage, type TKey } from "./image-dropzone-utils";
import * as styles from "./image-dropzone.css";

import type { SubmissionLogo } from "~/lib/submissions/types";

type LogoDropzoneProps = {
  existingLogo?: SubmissionLogo | null;
  onNewMediaChange?: (hasNewMedia: boolean) => void;
  organizationName: string;
  retryUpload?: boolean;
};

export function LogoDropzone({
  existingLogo = null,
  onNewMediaChange,
  organizationName,
  retryUpload = false,
}: LogoDropzoneProps) {
  const { t } = useTranslation();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [retryDismissed, setRetryDismissed] = useState(false);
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
      onNewMediaChange?.(true);
      setPreviewUrl(URL.createObjectURL(accepted));
      setRemoveExisting(Boolean(existingLogo));
      setRetryDismissed(false);
      setError("");
    },
    onDropRejected: (rejections) => {
      setError(rejectionMessage(rejections, "Could not add this image."));
    },
  });

  const visibleUrl = previewUrl ?? (!removeExisting ? existingLogo?.signedUrl : undefined);
  const hasImage = Boolean(visibleUrl);
  const retryRequired = retryUpload && !file && !retryDismissed;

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
          <div className={styles.logoPreview} data-replay="hide">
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
        <Button
          type="button"
          size="sm"
          variant="danger"
          onClick={(event) => {
            event.stopPropagation();
            clearLocalFile();
            onNewMediaChange?.(false);
            if (inputRef.current) {
              inputRef.current.value = "";
            }
            setRemoveExisting(Boolean(existingLogo));
            setRetryDismissed(true);
            setError("");
          }}
        >
          <Icon name="x" />
          {t("Remove logo")}
        </Button>
      ) : null}
      {removeExisting ? <input type="hidden" name="removeLogo" value="1" /> : null}
      {retryRequired ? <input type="hidden" name="retryLogoUpload" value="1" /> : null}
      {retryRequired ? (
        <div>
          <p className={styles.error} role="alert">
            {t("The previous upload failed. Choose the logo again before submitting.")}
          </p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setRemoveExisting(false);
              setRetryDismissed(true);
            }}
          >
            {t(existingLogo ? "Keep the current logo" : "Continue without a logo")}
          </Button>
        </div>
      ) : null}
      {error ? (
        <p className={styles.error} role="alert">
          {t(error as TKey)}
        </p>
      ) : null}
    </div>
  );
}
