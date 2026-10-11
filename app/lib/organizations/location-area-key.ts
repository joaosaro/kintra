/** Key for a city or a city's neighborhood in the generated location areas. */
export function getLocationAreaKey(city: string, neighborhood?: string | null) {
  const area = neighborhood?.trim();

  return area ? `${city.trim()}|${area}` : city.trim();
}
