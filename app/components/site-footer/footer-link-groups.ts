import type { LegalPageId } from "~/features/legal/components/legal-page";
import type en from "~/locales/en";

type FooterLegalGroup = {
  label: keyof typeof en;
  pages: readonly LegalPageId[];
};

/**
 * Policy pages listed in the site footer, grouped into columns. To add a legal
 * page, add it to `LegalPageId` and `legalLinkLabels`, then place it in a group
 * here (or a new group) — the check below fails until every page is listed.
 */
export const footerLegalGroups = [
  { label: "Legal", pages: ["privacy", "terms", "cookies", "legal-notice"] },
  {
    label: "Transparency",
    pages: ["data-rights", "reporting", "editorial-standards", "accessibility", "outreach"],
  },
] as const satisfies readonly FooterLegalGroup[];

type ListedLegalPage = (typeof footerLegalGroups)[number]["pages"][number];
type UnlistedLegalPage = Exclude<LegalPageId, ListedLegalPage>;

// Compile-time guard: errors with the missing page id(s) if one is not listed.
const everyLegalPageListed: [UnlistedLegalPage] extends [never] ? true : UnlistedLegalPage = true;
void everyLegalPageListed;
