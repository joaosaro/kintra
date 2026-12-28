import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { MAX_SUBMISSION_PHOTO_BYTES } from "~/lib/submissions/validation";

import { imageAccept, itemKey, type TKey } from "./image-dropzone-utils";
import * as styles from "./image-dropzone.css";
import { SortablePhoto } from "./sortable-photo";
import { usePhotoDropzoneItems } from "./use-photo-dropzone-items";

import type { SubmissionPhoto } from "~/lib/submissions/types";

type Props = {
  existingPhotos: SubmissionPhoto[];
  onNewMediaChange?: (hasNewMedia: boolean) => void;
};

export function PhotoDropzone({ existingPhotos, onNewMediaChange }: Props) {
  const { t } = useTranslation();
  const {
    announcement,
    atCapacity,
    collisionDetection,
    error,
    handleDragEnd,
    handleDropAccepted,
    handleDropRejected,
    items,
    newItems,
    order,
    removeItem,
    sensors,
    tokens,
  } = usePhotoDropzoneItems(existingPhotos);

  useEffect(() => {
    onNewMediaChange?.(newItems.length > 0);
  }, [newItems.length, onNewMediaChange]);

  const { getInputProps, getRootProps, inputRef, isDragAccept, isDragReject } = useDropzone({
    accept: imageAccept,
    maxSize: MAX_SUBMISSION_PHOTO_BYTES,
    multiple: true,
    noClick: atCapacity,
    noDrag: atCapacity,
    noKeyboard: atCapacity,
    onDropAccepted: handleDropAccepted,
    onDropRejected: handleDropRejected,
  });

  useEffect(() => {
    if (!inputRef.current || typeof DataTransfer === "undefined") {
      return;
    }
    const transfer = new DataTransfer();
    newItems.forEach((item) => transfer.items.add(item.file));
    try {
      inputRef.current.files = transfer.files;
    } catch {
      Object.defineProperty(inputRef.current, "files", {
        configurable: true,
        value: transfer.files,
      });
    }
  }, [inputRef, newItems]);

  return (
    <div className={styles.field}>
      <input type="hidden" name="photoOrder" value={JSON.stringify(order)} readOnly />
      <input type="hidden" name="photoTokens" value={JSON.stringify(tokens)} readOnly />
      {items.length > 0 && (
        <DndContext
          collisionDetection={collisionDetection}
          onDragEnd={handleDragEnd}
          sensors={sensors}
        >
          <SortableContext items={items.map(itemKey)}>
            <div className={styles.gallery}>
              {items.map((item) => (
                <SortablePhoto
                  key={itemKey(item)}
                  item={item}
                  onRemove={() => removeItem(itemKey(item))}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      <div
        {...getRootProps({
          className: [
            styles.dropzone,
            isDragAccept ? styles.active : "",
            isDragReject ? styles.rejected : "",
            atCapacity ? styles.disabled : "",
          ]
            .filter(Boolean)
            .join(" "),
        })}
      >
        <input
          {...getInputProps({
            "aria-label": t("Photos"),
            className: styles.hiddenInput,
            name: "photos",
          })}
        />
        <span className={styles.prompt}>
          <Icon name="upload" className={styles.icon} />
          <span className={styles.promptStrong}>
            {atCapacity ? t("Photo limit reached") : t("Drop photos or browse")}
          </span>
          <span>{t("{{count}} of 2 photos selected", { count: items.length })}</span>
        </span>
      </div>
      <p className={styles.hint}>
        {t("JPEG, PNG or WebP up to 500 KB each. Drag photos to reorder them.")}
      </p>
      {error ? (
        <p className={styles.error} role="alert">
          {t(error as TKey)}
        </p>
      ) : null}
      <p data-replay="mask" className={styles.visuallyHidden} aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
