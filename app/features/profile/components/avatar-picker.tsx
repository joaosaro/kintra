import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { AVATAR_TYPES, MAX_AVATAR_BYTES } from "~/lib/profile/profile-settings";

import { ProfileAvatar } from "./profile-avatar";
import * as styles from "./profile-settings.css";

type AvatarPickerProps = {
  currentUrl: string | null;
  name: string;
};

export function AvatarPicker({ currentUrl, name }: AvatarPickerProps) {
  const { t } = useTranslation();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState("");

  useEffect(
    () => () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    },
    [previewUrl],
  );

  const clearSelection = () => {
    setPreviewUrl(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const visibleUrl = previewUrl ?? (removed ? null : currentUrl);

  return (
    <div className={styles.avatarField}>
      <label className={styles.avatarLabel} htmlFor={inputId}>
        {t("Profile picture")}
      </label>
      <div className={styles.avatarRow}>
        <ProfileAvatar name={name} src={visibleUrl} />
        <div className={styles.avatarActions}>
          <input
            ref={inputRef}
            id={inputId}
            className={styles.fileInput}
            type="file"
            name="avatar"
            accept={AVATAR_TYPES.join(",")}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];

              if (!file) {
                return;
              }

              if (file.size > MAX_AVATAR_BYTES) {
                clearSelection();
                setError(t("Choose an image of 2 MB or less."));

                return;
              }

              setError("");
              setRemoved(false);
              setPreviewUrl(URL.createObjectURL(file));
            }}
          />
          <Button type="button" size="sm" onClick={() => inputRef.current?.click()}>
            <Icon name="upload" />
            {t(visibleUrl ? "Change picture" : "Upload picture")}
          </Button>
          {visibleUrl ? (
            <Button
              type="button"
              size="sm"
              variant="quiet"
              onClick={() => {
                clearSelection();
                setRemoved(true);
                setError("");
              }}
            >
              <Icon name="x" />
              {t("Remove picture")}
            </Button>
          ) : null}
        </div>
      </div>
      {removed && !previewUrl ? <input type="hidden" name="removeAvatar" value="1" /> : null}
      <p className={styles.avatarHint}>{t("JPEG, PNG or WebP up to 2 MB. Cropped to a square.")}</p>
      {error ? (
        <p className={styles.avatarError} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
