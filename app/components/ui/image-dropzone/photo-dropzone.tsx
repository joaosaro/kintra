import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { MAX_SUBMISSION_PHOTO_BYTES, MAX_SUBMISSION_PHOTOS } from "~/lib/submissions/validation";

import {
  imageAccept,
  itemKey,
  rejectionMessage,
  type PhotoItem,
  type TKey,
} from "./image-dropzone-utils";
import * as styles from "./image-dropzone.css";
import { SortablePhoto } from "./sortable-photo";

import type { SubmissionPhoto } from "~/lib/submissions/types";

export function PhotoDropzone({ existingPhotos }: { existingPhotos: SubmissionPhoto[] }) {
  const { t } = useTranslation();
  const [items, setItems] = useState<PhotoItem[]>(() =>
    existingPhotos.map((photo) => ({
      id: photo.id,
      kind: "existing",
      name: photo.originalName,
      previewUrl: photo.signedUrl,
    })),
  );
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const objectUrls = useRef(new Set<string>());
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const atCapacity = items.length >= MAX_SUBMISSION_PHOTOS;

  const { getInputProps, getRootProps, inputRef, isDragAccept, isDragReject } = useDropzone({
    accept: imageAccept,
    maxSize: MAX_SUBMISSION_PHOTO_BYTES,
    multiple: true,
    noClick: atCapacity,
    noDrag: atCapacity,
    noKeyboard: atCapacity,
    onDropAccepted: (files) => {
      const remaining = MAX_SUBMISSION_PHOTOS - items.length;
      const accepted = files.slice(0, remaining);
      const additions = accepted.map<PhotoItem>((file) => {
        const previewUrl = URL.createObjectURL(file);
        objectUrls.current.add(previewUrl);

        return {
          file,
          kind: "new",
          name: file.name,
          previewUrl,
          token: crypto.randomUUID(),
        };
      });
      setItems((current) => [...current, ...additions]);
      setError(files.length > remaining ? t("Choose no more than 2 photos.") : "");
      setAnnouncement(t("Added {{count}} photos", { count: additions.length }));
    },
    onDropRejected: (rejections) => {
      setError(rejectionMessage(rejections, "Could not add these images."));
    },
  });

  const newItems = items.filter(
    (item): item is Extract<PhotoItem, { kind: "new" }> => item.kind === "new",
  );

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

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current.clear();
    },
    [],
  );

  const order = items.map((item) =>
    item.kind === "existing"
      ? { kind: "existing" as const, id: item.id }
      : { kind: "new" as const, token: item.token },
  );
  const tokens = newItems.map((item) => item.token);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) {
      return;
    }
    setItems((current) => {
      const oldIndex = current.findIndex((item) => itemKey(item) === active.id);
      const newIndex = current.findIndex((item) => itemKey(item) === over.id);
      const reordered = arrayMove(current, oldIndex, newIndex);
      setAnnouncement(t("Photo order updated."));

      return reordered;
    });
  };

  const removeItem = (key: string) => {
    setItems((current) => {
      const item = current.find((candidate) => itemKey(candidate) === key);

      if (item?.kind === "new") {
        URL.revokeObjectURL(item.previewUrl);
        objectUrls.current.delete(item.previewUrl);
      }

      if (item) {
        setAnnouncement(t("Removed {{name}}", { name: item.name }));
      }

      return current.filter((candidate) => itemKey(candidate) !== key);
    });
    setError("");
  };

  return (
    <div className={styles.field}>
      <input type="hidden" name="photoOrder" value={JSON.stringify(order)} readOnly />
      <input type="hidden" name="photoTokens" value={JSON.stringify(tokens)} readOnly />
      {items.length > 0 && (
        <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd} sensors={sensors}>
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
      <p className={styles.visuallyHidden} aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
