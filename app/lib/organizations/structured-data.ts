import type { OrganizationDetail } from "./types";

// Schema.org data for a public profile. Exact addresses and coordinates are only
// published when the profile itself shows them, never for area-only listings.

/** "Neighborhood, City", without repeating a neighborhood named after its city. */
export function getOrganizationPlace(
  organization: Pick<OrganizationDetail, "neighborhood" | "city">,
) {
  const parts = [organization.neighborhood, organization.city].map((part) => part.trim());

  return parts
    .filter(
      (part, index) =>
        part && parts.findIndex((other) => other.toLowerCase() === part.toLowerCase()) === index,
    )
    .join(", ");
}

/** The most specific place for a title, unless the name already says it. */
export function getOrganizationTitlePlace(
  organization: Pick<OrganizationDetail, "name" | "neighborhood" | "city">,
) {
  const place = (organization.neighborhood || organization.city).trim();

  return place && !organization.name.toLowerCase().includes(place.toLowerCase()) ? place : "";
}

export function getOrganizationShareImage(
  organization: Pick<OrganizationDetail, "heroImageUrl" | "logoUrl">,
) {
  return organization.heroImageUrl || organization.logoUrl || null;
}

export function buildOrganizationJsonLd(
  organization: OrganizationDetail,
  { category, pageUrl, siteUrl }: { category?: string; pageUrl: string; siteUrl: string },
) {
  const toAbsolute = (value: string) => (value.startsWith("/") ? `${siteUrl}${value}` : value);
  const showsExactLocation = Boolean(organization.location) && !organization.locationArea;
  const images = [organization.heroImageUrl, ...organization.heroImageUrls].filter(
    (value, index, all): value is string => Boolean(value) && all.indexOf(value) === index,
  );

  return {
    "@context": "https://schema.org",
    "@type": organization.organizationType === "space" ? "Place" : "Organization",
    "@id": pageUrl,
    url: pageUrl,
    name: organization.name,
    ...(organization.acronym ? { alternateName: organization.acronym } : {}),
    ...(organization.description ? { description: organization.description } : {}),
    ...(organization.logoUrl ? { logo: toAbsolute(organization.logoUrl) } : {}),
    ...(images.length ? { image: images.map(toAbsolute) } : {}),
    ...(organization.websiteUrl ? { sameAs: [organization.websiteUrl] } : {}),
    ...(category ? { keywords: category } : {}),
    address: {
      "@type": "PostalAddress",
      ...(showsExactLocation && organization.address
        ? { streetAddress: organization.address }
        : {}),
      ...(showsExactLocation && organization.postalCode
        ? { postalCode: organization.postalCode }
        : {}),
      ...(organization.neighborhood ? { addressRegion: organization.neighborhood } : {}),
      addressLocality: organization.city || "Lisboa",
      addressCountry: "PT",
    },
    ...(showsExactLocation && organization.location
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: organization.location.latitude,
            longitude: organization.location.longitude,
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
