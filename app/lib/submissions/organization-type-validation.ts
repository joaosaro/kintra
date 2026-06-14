import type { OrganizationType } from "~/lib/organizations/types";

export function validateOrganizationType(value: OrganizationType | null) {
  return value ? undefined : "Choose an entity type.";
}
