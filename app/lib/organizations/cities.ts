export const cities = [
  {
    key: "Lisbon",
    label: "Lisbon" as const,
    center: [-9.1393, 38.7223] as [number, number],
    zoom: 12,
  },
  {
    key: "Coimbra",
    label: "Coimbra" as const,
    center: [-8.4289, 40.2056] as [number, number],
    zoom: 12,
  },
] as const;

export type CityKey = (typeof cities)[number]["key"];

export function getCity(key: CityKey) {
  return cities.find((c) => c.key === key) ?? cities[0];
}
