import sharp from "sharp";

const supportedFormats = new Set(["jpeg", "png", "webp"]);
const declaredMimeByFormat = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;
const MAX_IMAGE_PIXELS = 40_000_000;

export type ProcessedImage = {
  bytes: Buffer;
  extension: "webp";
  mimeType: "image/webp";
};

type ProcessImageOptions = {
  /** Crop to a centered square of this size, in pixels. */
  square?: number;
};

export async function processImageUpload(
  file: File,
  { square }: ProcessImageOptions = {},
): Promise<ProcessedImage> {
  const input = Buffer.from(await file.arrayBuffer());
  let image = sharp(input, { failOn: "error", limitInputPixels: MAX_IMAGE_PIXELS });
  const metadata = await image.metadata();
  const format = metadata.format;

  if (!format || !supportedFormats.has(format)) {
    throw new Error("The file content is not a supported JPEG, PNG, or WebP image.");
  }

  const expectedMime = declaredMimeByFormat[format as keyof typeof declaredMimeByFormat];

  if (file.type !== expectedMime) {
    throw new Error("The file type does not match its image content.");
  }

  // Sharp strips EXIF/IPTC/XMP metadata by default. Auto-rotation applies the
  // EXIF orientation to pixels before the source metadata is discarded.
  image = image.rotate();

  if (square) {
    image = image.resize(square, square, { fit: "cover" });
  }

  const bytes = await image.webp({ effort: 4, quality: 86 }).toBuffer();

  return { bytes, extension: "webp", mimeType: "image/webp" };
}
