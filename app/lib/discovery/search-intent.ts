import type { DiscoverySearchIntent } from "./types";
import type { OrganizationSummary } from "~/lib/organizations/types";

const broadFamilyTerms = [
  "escuteiro",
  "escuteiros",
  "escutismo",
  "escoteiro",
  "escoteiros",
  "escotismo",
  "scout",
  "scouts",
  "scouting",
];

export const scoutFamilyTerms = [
  "cne",
  "aep",
  "escuteiro",
  "escuteiros",
  "escutismo",
  "escoteiro",
  "escoteiros",
  "escotismo",
  "scout",
  "scouts",
  "scouting",
];

function normalizeSearchText(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function getUmbrellaSearchTerms(organization: OrganizationSummary) {
  return [
    organization.isUmbrella ? organization.name : organization.umbrella?.name,
    organization.isUmbrella ? organization.acronym : organization.umbrella?.acronym,
    ...(organization.umbrella?.aliases ?? []),
  ]
    .filter(Boolean)
    .map((term) => normalizeSearchText(String(term)));
}

function queryMatchesAnyTerm(normalizedQuery: string, terms: string[]) {
  return terms.some((term) => term && (normalizedQuery === term || term.includes(normalizedQuery)));
}

export function isFamilyToken(token: string) {
  return scoutFamilyTerms.some((term) => token.includes(term));
}

export function classifyDiscoverySearchIntent(
  query: string,
  organizations: OrganizationSummary[],
): DiscoverySearchIntent {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return "generic";
  }

  const hasBroadFamilyTerm = broadFamilyTerms.some((term) => normalizedQuery.includes(term));
  const hasUmbrellaMatch = organizations.some((organization) =>
    queryMatchesAnyTerm(normalizedQuery, getUmbrellaSearchTerms(organization)),
  );

  const hasLocalMatch = organizations.some((organization) => {
    if (!organization.umbrella) {
      return false;
    }

    const localText = normalizeSearchText(
      [organization.name, organization.neighborhood, organization.city].filter(Boolean).join(" "),
    );
    const hasUmbrellaToken = getUmbrellaSearchTerms(organization).some(
      (term) => term && normalizedQuery.includes(term),
    );
    const hasFamilyToken = broadFamilyTerms.some((term) => normalizedQuery.includes(term));
    const localTokens = normalizedQuery.split(/\s+/).filter((token) => !isFamilyToken(token));
    const hasLocalToken =
      localTokens.length > 0 && localTokens.every((token) => localText.includes(token));

    return (hasUmbrellaToken || hasFamilyToken) && hasLocalToken;
  });

  if (hasLocalMatch) {
    return "local";
  }

  if (hasUmbrellaMatch) {
    return "umbrella";
  }

  if (hasBroadFamilyTerm) {
    return "broad_family";
  }

  return "generic";
}

export function normalizedDiscoveryText(value: string) {
  return normalizeSearchText(value);
}

export function matchesDiscoveryQuery(text: string, query: string) {
  return matchesNormalizedDiscoveryQuery(normalizeSearchText(text), query);
}

/** Like `matchesDiscoveryQuery`, for text already passed through `normalizedDiscoveryText`. */
export function matchesNormalizedDiscoveryQuery(searchText: string, query: string) {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return true;
  }

  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return queryTokens.every((token) => {
    if (!isFamilyToken(token)) {
      return searchText.includes(token);
    }

    return scoutFamilyTerms.some((term) => searchText.includes(term));
  });
}
