import type { FileRejection } from "react-dropzone";
import type en from "~/locales/en";

export type TKey = keyof typeof en;

export const imageAccept = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

export type PhotoItem =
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

export function itemKey(item: PhotoItem) {
  return item.kind === "existing" ? `existing:${item.id}` : `new:${item.token}`;
}

export function rejectionMessage(rejections: FileRejection[], fallback: TKey): TKey {
  const code = rejections[0]?.errors[0]?.code;

  if (code === "file-too-large") {
    return "This image is too large.";
  }

  if (code === "file-invalid-type") {
    return "Choose a JPEG, PNG, or WebP image.";
  }

  if (code === "too-many-files") {
    return "Choose no more than 2 photos.";
  }

  return fallback;
}
