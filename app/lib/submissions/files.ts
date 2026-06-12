function isUploadedFile(value: FormDataEntryValue): value is File {
  return (
    typeof value !== "string" &&
    typeof value.name === "string" &&
    typeof value.size === "number" &&
    typeof value.type === "string" &&
    typeof value.arrayBuffer === "function"
  );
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
