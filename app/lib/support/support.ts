export const supportCategories = [
  "bug",
  "suggestion",
  "listing_issue",
  "account",
  "other",
] as const;

export type SupportCategory = (typeof supportCategories)[number];

export function isSupportCategory(value: string): value is SupportCategory {
  return supportCategories.includes(value as SupportCategory);
}
