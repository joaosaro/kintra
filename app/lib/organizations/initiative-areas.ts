import { getCity } from "./cities";

import type { OrganizationDetail, OrganizationSummary } from "./types";
import type { TFunction } from "i18next";

type Translation = TFunction<"translation", undefined>;

type InitiativeLike = Pick<OrganizationSummary, "city" | "neighborhood">;

export type InitiativeReferencePoint = {
  coordinates: [number, number];
  certainty: "approximate";
};

export type InitiativeBoundaryRequest = {
  mapCenter: [number, number];
  mapZoom: number;
  queries: string[];
  referencePoint: InitiativeReferencePoint;
};

export function getInitiativeAreaLabel(organization: InitiativeLike, t: Translation) {
  if (!organization.neighborhood.trim()) {
    return t("{{city}}-wide", { city: organization.city });
  }

  return t("{{area}} and wider {{city}}", {
    area: organization.neighborhood,
    city: organization.city,
  });
}

export function getInitiativeAreaScopeLabel(organization: InitiativeLike, t: Translation) {
  return organization.neighborhood.trim() ? t("Neighborhood-based") : t("City-wide");
}

export function getInitiativeBoundaryRequest(
  organization: Pick<OrganizationDetail, "city" | "location" | "neighborhood">,
): InitiativeBoundaryRequest {
  const city = getCity(organization.city);

  return {
    mapCenter: city.center,
    mapZoom: city.zoom,
    queries: [`${organization.city}, Portugal`],
    referencePoint: {
      coordinates: organization.location
        ? [organization.location.longitude, organization.location.latitude]
        : city.center,
      certainty: "approximate",
    },
  };
}
