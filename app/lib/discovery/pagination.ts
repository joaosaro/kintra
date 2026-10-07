import type { DiscoveryResultItem } from "./types";

export const discoveryPageSize = 24;

const maxDiscoveryPage = 200;

/** Parses a `?page=` value; anything missing or invalid is page 1. */
export function parseDiscoveryPage(value: string | null) {
  if (!value || !/^\d{1,4}$/.test(value)) {
    return 1;
  }

  return Math.min(Math.max(Number(value), 1), maxDiscoveryPage);
}

/** The id whose card a result row needs: the entry itself, or the group's umbrella. */
export function getResultCardId(item: DiscoveryResultItem) {
  return item.type === "umbrella_group" ? item.umbrella.id : item.organization.id;
}

/**
 * Pages are cumulative ("Show more"): page N shows the first N × pageSize
 * results. An umbrella group counts as one result.
 */
export function paginateResults(
  results: DiscoveryResultItem[],
  page: number,
  pageSize = discoveryPageSize,
) {
  const visibleCount = Math.max(1, page) * pageSize;
  const items = results.slice(0, visibleCount);

  return {
    items,
    cardIds: [...new Set(items.map(getResultCardId))],
    hasMore: results.length > visibleCount,
    total: results.length,
  };
}

/**
 * Drops umbrella group member lists from server-rendered rows. A group row
 * only needs its members for map focus, which waits for the client index (it
 * rebuilds full groups); sending them would put every member of a large
 * umbrella (about 1,500 at 10k entries) into the HTML.
 */
export function withoutGroupMembers(item: DiscoveryResultItem): DiscoveryResultItem {
  return item.type === "umbrella_group" ? { ...item, organizations: [] } : item;
}
