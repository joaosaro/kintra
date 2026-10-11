import type {
  OrganizationLegalForm,
  OrganizationType,
  PublicPositionStatus,
  ReligiousAffiliationStatus,
} from "~/lib/organizations/types";
import type en from "~/locales/en";

export type TKey = keyof typeof en;

export const legalFormLabels: Record<OrganizationLegalForm, TKey> = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
};

export const organizationTypeLabels: Record<OrganizationType, TKey> = {
  initiative: "No fixed space",
  space: "Has a space",
};

export const publicPositionStatusLabels: Record<PublicPositionStatus, TKey> = {
  neutral: "Neutral across major political alignments",
  unofficial_tendency: "Unofficial tendency",
  official_alignment: "Official alignment",
};

export const religiousAffiliationStatusLabels: Record<ReligiousAffiliationStatus, TKey> = {
  non_religious: "No religious affiliation",
  faith_based: "Faith-based",
  official_affiliation: "Official religious affiliation",
};
