function isUploadedFile(value: FormDataEntryValue): value is File {
  return (
    typeof value !== "string" &&
    typeof value.name === "string" &&
    typeof value.size === "number" &&
    typeof value.type === "string" &&
    typeof value.arrayBuffer === "function"
  );
}

export type PhotoOrderEntry =
  | { kind: "existing"; id: string }
  | { kind: "new"; token: string };

export type OrderedPhotoUploadData = {
  filesByToken: Map<string, File>;
  order: PhotoOrderEntry[];
};

export type OrderedPhotoUploadResult =
  | { data: OrderedPhotoUploadData; error: null }
  | { data: null; error: string };

function parseJsonArray(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function getOrderedPhotoUpload(
  formData: FormData,
): OrderedPhotoUploadResult {
  const rawOrder = parseJsonArray(formData.get("photoOrder"));
  const rawTokens = parseJsonArray(formData.get("photoTokens"));
  if (!rawOrder || !rawTokens) {
    return { data: null, error: "The photo selection could not be read." };
  }
  if (rawOrder.length > 3) {
    return { data: null, error: "A submission can have at most 3 photos." };
  }
  if (!rawTokens.every((token): token is string => typeof token === "string")) {
    return { data: null, error: "The photo selection could not be read." };
  }

  const order: PhotoOrderEntry[] = [];
  const existingIds = new Set<string>();
  const newTokens = new Set<string>();
  for (const entry of rawOrder) {
    if (
      typeof entry !== "object" ||
      entry === null ||
      !("kind" in entry)
    ) {
      return { data: null, error: "The photo selection could not be read." };
    }
    if (
      entry.kind === "existing" &&
      "id" in entry &&
      typeof entry.id === "string" &&
      entry.id
    ) {
      if (existingIds.has(entry.id)) {
        return { data: null, error: "The photo selection contains duplicates." };
      }
      existingIds.add(entry.id);
      order.push({ kind: "existing", id: entry.id });
      continue;
    }
    if (
      entry.kind === "new" &&
      "token" in entry &&
      typeof entry.token === "string" &&
      entry.token
    ) {
      if (newTokens.has(entry.token)) {
        return { data: null, error: "The photo selection contains duplicates." };
      }
      newTokens.add(entry.token);
      order.push({ kind: "new", token: entry.token });
      continue;
    }
    return { data: null, error: "The photo selection could not be read." };
  }

  if (
    rawTokens.length !== newTokens.size ||
    new Set(rawTokens).size !== rawTokens.length ||
    rawTokens.some((token) => !newTokens.has(token))
  ) {
    return { data: null, error: "The selected photo files do not match." };
  }

  const files = getPhotoFiles(formData);
  if (files.length !== rawTokens.length) {
    return { data: null, error: "The selected photo files do not match." };
  }

  return {
    data: {
      filesByToken: new Map(rawTokens.map((token, index) => [token, files[index]])),
      order,
    },
    error: null,
  };
}

export function getPhotoFiles(formData: FormData) {
  return formData
    .getAll("photos")
    .filter(isUploadedFile)
    .filter((file) => file.size > 0);
}

export function getLogoFile(formData: FormData) {
  const file = formData.get("logo");
  return file && isUploadedFile(file) && file.size > 0 ? file : null;
}
