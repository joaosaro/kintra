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
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import {
  MAX_ORGANIZATION_LOGO_BYTES,
  MAX_SUBMISSION_PHOTO_BYTES,
  MAX_SUBMISSION_PHOTOS,
} from "~/lib/submissions/validation";

import * as styles from "./image-dropzone.css";

import type {
  SubmissionLogo,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type en from "~/locales/en";

type TKey = keyof typeof en;

const imageAccept = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

function rejectionMessage(rejections: FileRejection[], fallback: TKey): TKey {
  const code = rejections[0]?.errors[0]?.code;
  if (code === "file-too-large") return "This image is too large.";
  if (code === "file-invalid-type") return "Choose a JPEG, PNG, or WebP image.";
  if (code === "too-many-files") return "Choose no more than 3 photos.";
  return fallback;
}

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
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
  };

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const {
    getInputProps,
    getRootProps,
    inputRef,
    isDragAccept,
    isDragReject,
  } = useDropzone({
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

  const visibleUrl =
    previewUrl ?? (!removeExisting ? existingLogo?.signedUrl : undefined);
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
            <span>{t("JPEG, PNG or WebP up to 2 MB")}</span>
          </span>
        )}
      </div>
      {(file || (!removeExisting && existingLogo)) && (
        <button
          type="button"
          className={styles.overlayAction}
          style={{ position: "static", justifySelf: "start" }}
          onClick={(event) => {
            event.stopPropagation();
            clearLocalFile();
            if (inputRef.current) inputRef.current.value = "";
            setRemoveExisting(Boolean(existingLogo));
            setError("");
          }}
        >
          <Icon name="x" />
          {t("Remove logo")}
        </button>
      )}
      {removeExisting && <input type="hidden" name="removeLogo" value="1" />}
      {error && (
        <p className={styles.error} role="alert">
          {t(error as TKey)}
        </p>
      )}
    </div>
  );
}

type PhotoItem =
  | {
      kind: "existing";
      id: string;
      name: string;
      previewUrl?: string;
    }
  | {
      kind: "new";
      token: string;
      file: File;
      name: string;
      previewUrl: string;
    };

function itemKey(item: PhotoItem) {
  return item.kind === "existing"
    ? `existing:${item.id}`
    : `new:${item.token}`;
}

function SortablePhoto({
  item,
  onRemove,
}: {
  item: PhotoItem;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const key = itemKey(item);
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: key });

  return (
    <div
      ref={setNodeRef}
      className={`${styles.photoCard} ${isDragging ? styles.dragging : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <img src={item.previewUrl} alt="" className={styles.photoImage} />
      <div className={styles.photoActions}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t("Drag {{name}} to reorder", { name: item.name })}
          {...attributes}
          {...listeners}
        >
          <Icon name="grip" />
        </button>
        <span className={styles.filename} title={item.name}>
          {item.name}
        </span>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t("Remove {{name}}", { name: item.name })}
          onClick={onRemove}
        >
          <Icon name="x" />
        </button>
      </div>
    </div>
  );
}

export function PhotoDropzone({
  existingPhotos,
}: {
  existingPhotos: SubmissionPhoto[];
}) {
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

  const {
    getInputProps,
    getRootProps,
    inputRef,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    accept: imageAccept,
    disabled: atCapacity,
    maxSize: MAX_SUBMISSION_PHOTO_BYTES,
    multiple: true,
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
      setError(
        files.length > remaining ? t("Choose no more than 3 photos.") : "",
      );
      setAnnouncement(
        t("Added {{count}} photos", { count: additions.length }),
      );
    },
    onDropRejected: (rejections) => {
      setError(rejectionMessage(rejections, "Could not add these images."));
    },
  });

  const newItems = items.filter(
    (item): item is Extract<PhotoItem, { kind: "new" }> => item.kind === "new",
  );
  useEffect(() => {
    if (!inputRef.current || typeof DataTransfer === "undefined") return;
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
    if (!over || active.id === over.id) return;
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
      if (item) setAnnouncement(t("Removed {{name}}", { name: item.name }));
      return current.filter((candidate) => itemKey(candidate) !== key);
    });
    setError("");
  };

  return (
    <div className={styles.field}>
      <input
        type="hidden"
        name="photoOrder"
        value={JSON.stringify(order)}
        readOnly
      />
      <input
        type="hidden"
        name="photoTokens"
        value={JSON.stringify(tokens)}
        readOnly
      />
      {items.length > 0 && (
        <DndContext
          collisionDetection={closestCenter}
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
            disabled: atCapacity,
            name: "photos",
          })}
        />
        <span className={styles.prompt}>
          <Icon name="upload" className={styles.icon} />
          <span className={styles.promptStrong}>
            {atCapacity ? t("Photo limit reached") : t("Drop photos or browse")}
          </span>
          <span>
            {t("{{count}} of 3 photos selected", { count: items.length })}
          </span>
        </span>
      </div>
      <p className={styles.hint}>
        {t("JPEG, PNG or WebP up to 10 MB each. Drag photos to reorder them.")}
      </p>
      {error && (
        <p className={styles.error} role="alert">
          {t(error as TKey)}
        </p>
      )}
      <p className={styles.visuallyHidden} aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
