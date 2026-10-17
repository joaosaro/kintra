import { projectPublicLocation } from "~/lib/organizations/location-privacy";

import type { DiscoveryIndexEntry } from "./types";
import type {
  CategoryKey,
  DirectoryEntryType,
  OrganizationLegalForm,
  PublicPositionStatus,
  ReligiousAffiliationStatus,
} from "~/lib/organizations/types";

type IndexRow = Record<string, unknown>;

/** Columns read from `public_directory_entries` for the discovery index. */
export const discoveryIndexFields = `
  id,
  slug,
  name,
  acronym,
  entry_type,
  primary_category,
  categories,
  city,
  neighborhood,
  location_visibility,
  location_area,
  latitude,
  longitude,
  is_umbrella,
  umbrella_aliases,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  organization_legal_form,
  public_position_status,
  religious_affiliation_status,
  listing_score,
  connection_count
`;

function entryTypeFromRow(value: unknown): DirectoryEntryType {
  return value === "space" || value === "umbrella_organization" ? value : "initiative";
}

function nullableString(value: unknown) {
  return value == null || value === "" ? null : String(value);
}

/**
 * Maps a public directory row to a compact index entry. The public view returns
 * the pin for every visible entry; neighborhood and city entries without one
 * are placed at the center of their area.
 */
export function mapDiscoveryIndexEntry(row: IndexRow): DiscoveryIndexEntry {
  const latitude = row.latitude == null ? null : Number(row.latitude);
  const longitude = row.longitude == null ? null : Number(row.longitude);
  const projection = projectPublicLocation({
    area: nullableString(row.location_area),
    city: nullableString(row.city),
    latitude: Number.isNaN(latitude) ? null : latitude,
    longitude: Number.isNaN(longitude) ? null : longitude,
    neighborhood: nullableString(row.neighborhood),
    visibility: row.location_visibility,
  });

  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name ?? ""),
    acronym: String(row.acronym ?? ""),
    organizationType: entryTypeFromRow(row.entry_type),
    primaryCategory: row.primary_category as CategoryKey,
    categories: (row.categories as string[] | null) ?? [],
    city: String(row.city ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    location: projection.location,
    locationArea: projection.locationArea,
    isUmbrella: row.is_umbrella === true,
    aliases: (row.umbrella_aliases as string[] | null) ?? [],
    umbrellaId: nullableString(row.umbrella_organization_id),
    umbrellaRelationshipLabel: nullableString(row.umbrella_relationship_label),
    umbrellaSortOrder: row.umbrella_sort_order == null ? 0 : Number(row.umbrella_sort_order),
    organizationLegalForm: (row.organization_legal_form as OrganizationLegalForm | null) ?? null,
    publicPositionStatus: (row.public_position_status as PublicPositionStatus | null) ?? null,
    religiousAffiliationStatus:
      (row.religious_affiliation_status as ReligiousAffiliationStatus | null) ?? null,
    listingScore: row.listing_score == null ? 0 : Number(row.listing_score),
    connectionCount: row.connection_count == null ? 0 : Number(row.connection_count),
  };
}
