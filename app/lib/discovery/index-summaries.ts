import type { DiscoveryIndexEntry, DiscoveryResultItem } from "./types";
import type { OrganizationSummary, OrganizationUmbrellaSummary } from "~/lib/organizations/types";

function toUmbrellaSummary(
  umbrella: DiscoveryIndexEntry,
  member: DiscoveryIndexEntry,
): OrganizationUmbrellaSummary {
  return {
    id: umbrella.id,
    slug: umbrella.slug,
    name: umbrella.name,
    acronym: umbrella.acronym,
    aliases: umbrella.aliases,
    description: "",
    primaryCategory: umbrella.primaryCategory,
    categories: umbrella.categories,
    logoUrl: null,
    relationshipLabel: member.umbrellaRelationshipLabel,
    sortOrder: member.umbrellaSortOrder,
  };
}

/**
 * Turns index entries into the summaries discovery filters, composes, and
 * renders. Description and logos stay empty until the entry's card is loaded
 * (see `mergeDiscoveryCard`). Members of an umbrella that is not in the index
 * are treated as independent, as the server does for unapproved umbrellas.
 */
export function indexEntriesToSummaries(entries: DiscoveryIndexEntry[]): OrganizationSummary[] {
  const umbrellasById = new Map(
    entries.filter((entry) => entry.isUmbrella).map((entry) => [entry.id, entry] as const),
  );

  return entries.map((entry) => {
    const umbrella = entry.umbrellaId ? umbrellasById.get(entry.umbrellaId) : undefined;

    return {
      id: entry.id,
      slug: entry.slug,
      name: entry.name,
      acronym: entry.acronym,
      logoUrl: null,
      organizationLegalForm: entry.organizationLegalForm,
      organizationType: entry.organizationType,
      primaryCategory: entry.primaryCategory,
      categories: entry.categories,
      neighborhood: entry.neighborhood,
      city: entry.city,
      description: "",
      location: entry.location,
      locationArea: entry.locationArea ?? null,
      isUmbrella: entry.isUmbrella,
      umbrella: umbrella ? toUmbrellaSummary(umbrella, entry) : null,
      publicPositionStatus: entry.publicPositionStatus,
      religiousAffiliationStatus: entry.religiousAffiliationStatus,
      // Indexes cached before the score existed have no value; treat as unranked.
      listingScore: entry.listingScore ?? 0,
      connectionCount: entry.connectionCount ?? 0,
    };
  });
}

/** Fills a summary built from the index with its loaded card's details. */
export function mergeDiscoveryCard(
  summary: OrganizationSummary,
  card: OrganizationSummary | undefined,
): OrganizationSummary {
  if (!card) {
    return summary;
  }

  return {
    ...summary,
    description: card.description,
    logoUrl: card.logoUrl,
    updatedAt: card.updatedAt,
    umbrella:
      summary.umbrella && card.umbrella
        ? {
            ...summary.umbrella,
            description: card.umbrella.description,
            logoUrl: card.umbrella.logoUrl,
          }
        : summary.umbrella,
  };
}

/** Fills a result row with the loaded cards it needs (see `getResultCardId`). */
export function mergeResultItemCards(
  item: DiscoveryResultItem,
  cards: ReadonlyMap<string, OrganizationSummary>,
): DiscoveryResultItem {
  if (item.type === "umbrella_group") {
    const umbrellaCard = cards.get(item.umbrella.id);

    if (!umbrellaCard) {
      return item;
    }

    return {
      ...item,
      umbrella: {
        ...item.umbrella,
        description: umbrellaCard.description,
        logoUrl: umbrellaCard.logoUrl,
      },
    };
  }

  const card = cards.get(item.organization.id);

  if (!card) {
    return item;
  }

  const organization = mergeDiscoveryCard(item.organization, card);

  return {
    ...item,
    organization,
    umbrellaContext: item.umbrellaContext ? organization.umbrella : null,
  };
}
