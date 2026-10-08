import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type { UmbrellaStructureFilter } from "~/lib/organizations/types";

export const legalFormOptions: DiscoveryOrganizationLegalFormFilter[] = [
  "all",
  "association",
  "cooperative",
  "informal",
  "not_specified",
];

export const umbrellaOptions: UmbrellaStructureFilter[] = [
  "all",
  "independent",
  "part_of_umbrella",
];

export const publicPositionOptions: DiscoveryPublicPositionFilter[] = [
  "all",
  "neutral",
  "unofficial_tendency",
  "official_alignment",
  "undisclosed",
];

export const religiousAffiliationOptions: DiscoveryReligiousAffiliationFilter[] = [
  "all",
  "non_religious",
  "faith_based",
  "official_affiliation",
  "undisclosed",
];

export type TranslateLabel = (key: string) => string;

export function getLegalFormLabel(value: DiscoveryOrganizationLegalFormFilter, t: TranslateLabel) {
  switch (value) {
    case "association":
      return t("Association");
    case "cooperative":
      return t("Cooperative");
    case "informal":
      return t("Informal");
    case "not_specified":
      return t("Not specified");
    default:
      return t("Any legal form");
  }
}

export function getUmbrellaLabel(value: UmbrellaStructureFilter, t: TranslateLabel) {
  switch (value) {
    case "independent":
      return t("Single-space organizations");
    case "part_of_umbrella":
      return t("Multi-space organizations");
    default:
      return t("Any structure");
  }
}

export function getPublicPositionLabel(value: DiscoveryPublicPositionFilter, t: TranslateLabel) {
  switch (value) {
    case "neutral":
      return t("Neutral across major political alignments");
    case "unofficial_tendency":
      return t("Possible unofficial political tendency");
    case "official_alignment":
      return t("Has stated political alignment");
    case "undisclosed":
      return t("No political statement listed");
    default:
      return t("Any political statement");
  }
}

export function getReligiousAffiliationLabel(
  value: DiscoveryReligiousAffiliationFilter,
  t: TranslateLabel,
) {
  switch (value) {
    case "non_religious":
      return t("No religious affiliation");
    case "faith_based":
      return t("Faith-based");
    case "official_affiliation":
      return t("Official religious affiliation");
    case "undisclosed":
      return t("No religious affiliation listed");
    default:
      return t("Any religious affiliation");
  }
}
