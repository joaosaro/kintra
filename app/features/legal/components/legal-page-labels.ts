import type { LegalPageId } from "./legal-page";
import type en from "~/locales/en";

export const legalLinkLabels: Record<LegalPageId, keyof typeof en> = {
  privacy: "Privacy notice",
  terms: "Terms of use",
  "legal-notice": "Legal identity",
  "data-rights": "Data rights",
  cookies: "Storage and cookies",
  reporting: "Report content",
  accessibility: "Accessibility",
  outreach: "Community contact",
  "editorial-standards": "Editorial standards",
};
