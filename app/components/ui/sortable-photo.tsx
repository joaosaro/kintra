import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import { itemKey, type PhotoItem } from "./image-dropzone-utils";
import * as styles from "./image-dropzone.css";

export function SortablePhoto({ item, onRemove }: { item: PhotoItem; onRemove: () => void }) {
  const { t } = useTranslation();
  const key = itemKey(item);
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id: key,
  });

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
