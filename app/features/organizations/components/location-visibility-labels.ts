import type { LocationVisibility } from "~/lib/organizations/location-privacy";
import type en from "~/locales/en";

export const locationVisibilityLabels: Record<LocationVisibility, keyof typeof en> = {
  city: "City",
  exact: "Exact address",
  neighborhood: "Neighborhood",
};
