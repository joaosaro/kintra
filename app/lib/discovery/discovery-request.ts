export const maxSearchQueryLength = 100;

export const maxCardIds = 24;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns the requested directory version, or null when missing or malformed. */
export function parseDirectoryVersion(searchParams: URLSearchParams) {
  const value = searchParams.get("v");

  if (!value || !/^\d{1,15}$/.test(value)) {
    return null;
  }

  return Number(value);
}

/** Returns the same URL pinned to the current directory version. */
export function withDirectoryVersion(url: URL, version: number) {
  const next = new URL(url);
  next.searchParams.set("v", String(version));

  return `${next.pathname}${next.search}`;
}

/** Returns the trimmed query, or null when it is too long to search. */
export function parseSearchQuery(searchParams: URLSearchParams) {
  const query = (searchParams.get("q") ?? "").trim();

  return query.length > maxSearchQueryLength ? null : query;
}

/** Returns unique, valid card ids in request order, or null when the list is invalid. */
export function parseCardIds(searchParams: URLSearchParams) {
  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean);
  const uniqueIds = [...new Set(ids)];

  if (uniqueIds.length === 0 || uniqueIds.length > maxCardIds) {
    return null;
  }

  return uniqueIds.every((id) => uuidPattern.test(id)) ? uniqueIds : null;
}
