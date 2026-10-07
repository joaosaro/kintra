// Public logo URLs for approved directory entries, served (resized and cached)
// by the `api/logos/:id` route. The `k` key changes whenever the stored logo
// changes, so the URL can be cached indefinitely and never expires.

function fnv1a32(value: string, seed: number) {
  let hash = seed >>> 0;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  return hash.toString(16).padStart(8, "0");
}

/** Short, non-reversible key for a logo object path; reveals nothing about the path. */
export function getLogoKey(objectPath: string) {
  return `${fnv1a32(objectPath, 0x811c9dc5)}${fnv1a32(objectPath, 0x01000193)}`;
}

export function getPublicLogoUrl(entryId: string, objectPath: string) {
  return `/api/logos/${entryId}?k=${getLogoKey(objectPath)}`;
}
