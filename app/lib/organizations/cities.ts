export const cities = [
  {
    key: "Lisbon",
    label: "Lisbon" as const,
    center: [-9.1393, 38.7223] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Centro Histórico",
      "Centro / Avenidas",
      "Arroios / Anjos",
      "Alvalade / Areeiro",
      "Estrela / Campo de Ourique",
      "Alcântara / Belém / Ajuda",
      "Benfica / Carnide / Telheiras",
      "Lumiar / Santa Clara",
      "Olivais / Parque das Nações",
      "Marvila / Beato / Penha de França",
    ],
  },
  {
    key: "Coimbra",
    label: "Coimbra" as const,
    center: [-8.4289, 40.2056] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Baixa / Centro Histórico",
      "Alta / Universidade",
      "Celas / Solum / Norton de Matos",
      "Olivais / Tovim / Portela",
      "Santa Clara / Margem Sul",
      "São Martinho / Ribeira de Frades",
      "Eiras / Pedrulha / São Paulo de Frades",
      "Taveiro / Cernache / Sudoeste",
      "Ceira",
      "Mondego Este",
      "Norte Rural de Coimbra",
    ] as string[],
  },
] as const;

export type CityKey = (typeof cities)[number]["key"];

export function getCity(key: CityKey | string) {
  return cities.find((c) => c.key === key) ?? cities[0];
}
