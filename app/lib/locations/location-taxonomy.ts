export type LocationCityOption = {
  key: string;
  label: string;
  neighborhoods: string[];
};

export function cityExists(city: string, locationOptions: LocationCityOption[]) {
  return locationOptions.some((option) => option.key === city);
}

export function neighborhoodExists(
  city: string,
  neighborhood: string,
  locationOptions: LocationCityOption[],
) {
  if (!neighborhood) {
    return true;
  }

  return (
    locationOptions
      .find((option) => option.key === city)
      ?.neighborhoods.includes(neighborhood) ?? false
  );
}
