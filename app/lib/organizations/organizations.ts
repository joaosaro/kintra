import { organizationFixtures } from "./fixtures";
import type {
  OrganizationDetail,
  OrganizationFilters,
  OrganizationSummary,
} from "./types";

export async function listOrganizations(
  filters: OrganizationFilters = {},
): Promise<OrganizationSummary[]> {
  const query = filters.query?.trim().toLocaleLowerCase() ?? "";
  const category = filters.category ?? "all";

  return organizationFixtures.filter((organization) => {
    const matchesCategory =
      category === "all" || organization.primaryCategory === category;
    const searchable = [
      organization.name,
      organization.neighborhood,
      organization.shortDescription,
      ...organization.categories,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return matchesCategory && (!query || searchable.includes(query));
  });
}

export async function getOrganizationBySlug(
  slug: string,
): Promise<OrganizationDetail | null> {
  return (
    organizationFixtures.find((organization) => organization.slug === slug) ??
    null
  );
}
