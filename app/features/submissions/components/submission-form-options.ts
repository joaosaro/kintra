import type { OrganizationLegalForm, OrganizationType } from "~/lib/organizations/types";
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
