import {
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { MAX_SUBMISSION_PHOTOS } from "~/lib/submissions/validation";

import { itemKey, rejectionMessage, type PhotoItem } from "./image-dropzone-utils";

import type { FileRejection } from "react-dropzone";
import type { SubmissionPhoto } from "~/lib/submissions/types";

export function usePhotoDropzoneItems(existingPhotos: SubmissionPhoto[]) {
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
  const newItems = items.filter(
    (item): item is Extract<PhotoItem, { kind: "new" }> => item.kind === "new",
  );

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

  const handleDropAccepted = (files: File[]) => {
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
  };

  const handleDropRejected = (rejections: FileRejection[]) => {
    setError(rejectionMessage(rejections, "Could not add these images."));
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

  return {
    atCapacity,
    collisionDetection: closestCenter,
    error,
    handleDropAccepted,
    handleDropRejected,
    items,
    announcement,
    newItems,
    order,
    removeItem,
    sensors,
    handleDragEnd,
    tokens,
  };
}
