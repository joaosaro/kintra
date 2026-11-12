import {
  categoryPalettes,
  fallbackCategoryIcon,
  fallbackCategoryPalette,
  isCategoryIcon,
  isCategoryPalette,
} from "./presets";

import type { Category, CategoryKey, CategoryRecord } from "./types";
import type { SupportedLocale } from "~/lib/i18n";

export const fallbackCategoryKey: CategoryKey = "other";

export type CategoryCatalog = {
  /** Every category, in curator order. */
  list: Category[];
  /** Whether a value is a managed category key (secondary lists can also hold free-text tags). */
  has: (key: string) => boolean;
  /** The category for a key; unknown keys resolve to "other" so colours and icons always render. */
  get: (key: string | null | undefined) => Category;
  /** Display text for a stored value: the category name for keys, the value itself for free-text tags. */
  label: (value: string) => string;
};

/** Maps a `public.categories` row to a record, tolerating unknown preset ids. */
export function categoryRecordFromRow(row: Record<string, unknown>): CategoryRecord {
  return {
    key: String(row.key),
    names: { en: String(row.name_en ?? row.key), pt: String(row.name_pt ?? row.key) },
    icon: isCategoryIcon(row.icon) ? row.icon : fallbackCategoryIcon,
    palette: isCategoryPalette(row.palette) ? row.palette : fallbackCategoryPalette,
    position: Number(row.position ?? 0),
  };
}

export function resolveCategory(record: CategoryRecord, locale: SupportedLocale): Category {
  const colors = categoryPalettes[record.palette];

  return {
    icon: record.icon,
    key: record.key,
    label: record.names[locale],
    palette: record.palette,
    text: colors.text,
    tone: colors.tone,
  };
}

const unknownCategory = (locale: SupportedLocale): Category =>
  resolveCategory(
    {
      icon: fallbackCategoryIcon,
      key: fallbackCategoryKey,
      names: { en: "Other", pt: "Outro" },
      palette: fallbackCategoryPalette,
      position: Number.MAX_SAFE_INTEGER,
    },
    locale,
  );

export function sortCategoryRecords(records: readonly CategoryRecord[]) {
  return [...records].sort((a, b) => a.position - b.position || a.key.localeCompare(b.key));
}

export function createCategoryCatalog(
  records: readonly CategoryRecord[],
  locale: SupportedLocale,
): CategoryCatalog {
  const list = sortCategoryRecords(records).map((record) => resolveCategory(record, locale));
  const byKey = new Map(list.map((category) => [category.key, category]));
  const fallback = byKey.get(fallbackCategoryKey) ?? unknownCategory(locale);

  return {
    get: (key) => (key ? byKey.get(key) : undefined) ?? fallback,
    has: (key) => byKey.has(key),
    label: (value) => byKey.get(value)?.label ?? value,
    list,
  };
}

/** Categories from the root loader inside a route `meta` function. */
export function categoryRecordsFromMatches(
  matches: readonly ({ id?: string; loaderData?: unknown } | undefined)[],
): CategoryRecord[] {
  const rootData = matches.find((match) => match?.id === "root")?.loaderData as
    | { categories?: unknown }
    | undefined;

  return Array.isArray(rootData?.categories) ? (rootData.categories as CategoryRecord[]) : [];
}

/** Keys in display order after moving `key` one step up or down; null when it can't move. */
export function orderAfterMove(
  records: readonly CategoryRecord[],
  key: CategoryKey,
  direction: "up" | "down",
): CategoryKey[] | null {
  const keys = sortCategoryRecords(records).map((record) => record.key);
  const index = keys.indexOf(key);
  const target = direction === "up" ? index - 1 : index + 1;

  if (index < 0 || target < 0 || target >= keys.length) {
    return null;
  }

  [keys[index], keys[target]] = [keys[target], keys[index]];

  return keys;
}

/** Keys in display order with a new category added just before "other" (or last). */
export function orderAfterInsert(records: readonly CategoryRecord[], key: CategoryKey) {
  const keys = sortCategoryRecords(records).map((record) => record.key);
  const otherIndex = keys.indexOf(fallbackCategoryKey);

  keys.splice(otherIndex < 0 ? keys.length : otherIndex, 0, key);

  return keys;
}

/** Evenly spaced positions for an order, so earlier gaps and ties never matter. */
export function positionsForOrder(keys: readonly CategoryKey[]) {
  return new Map(keys.map((key, index) => [key, (index + 1) * 10]));
}
