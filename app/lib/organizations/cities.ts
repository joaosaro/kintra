export const lisbonMetropolitanArea = "lisbon-metropolitan-area";

const coimbraRegion = "coimbra-region";
const madeiraRegion = "madeira";

/** localStorage key that turns test-only places on in one browser. */
export const testLocationsStorageKey = "kintrae:show-test-locations";

/**
 * Test-only places, for trying location scenarios. Shown in development, when
 * VITE_SHOW_TEST_LOCATIONS is "true" at build time, or in a browser where
 * localStorage holds `kintrae:show-test-locations = "true"`. They never reach
 * the public directory by accident.
 */
const showTestLocationsInBuild =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_TEST_LOCATIONS === "true";

function readBrowserFlag() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(testLocationsStorageKey) === "true";
  } catch {
    return false;
  }
}

/**
 * The server can't read localStorage, so a browser-only opt-in is true here
 * but false in the server render. UI rendered on the server should use
 * useCityOptions to avoid a hydration mismatch.
 */
export const showTestLocations = showTestLocationsInBuild || readBrowserFlag();

const allLocationRegions = [
  {
    key: lisbonMetropolitanArea,
    label: "Área Metropolitana de Lisboa" as const,
    center: [-9.1604, 38.7436] as [number, number],
    zoom: 9,
    cities: [
      "Lisbon",
      "Alcochete",
      "Almada",
      "Amadora",
      "Barreiro",
      "Cascais",
      "Loures",
      "Mafra",
      "Moita",
      "Montijo",
      "Odivelas",
      "Oeiras",
      "Palmela",
      "Seixal",
      "Sesimbra",
      "Setúbal",
      "Sintra",
      "Vila Franca de Xira",
    ],
  },
  {
    key: coimbraRegion,
    label: "Coimbra" as const,
    center: [-8.4289, 40.2056] as [number, number],
    zoom: 12,
    cities: ["Coimbra"],
  },
  {
    key: madeiraRegion,
    label: "Madeira" as const,
    center: [-16.51, 32.52] as [number, number],
    zoom: 10,
    cities: ["Ilhas Desertas"],
    testOnly: true,
  },
] as const;

const allCities = [
  {
    key: "Lisbon",
    label: "Lisbon" as const,
    region: lisbonMetropolitanArea,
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
    key: "Alcochete",
    label: "Alcochete" as const,
    region: lisbonMetropolitanArea,
    center: [-8.9607, 38.7553] as [number, number],
    zoom: 12,
    neighborhoods: ["Alcochete / Samouco / São Francisco"],
  },
  {
    key: "Almada",
    label: "Almada" as const,
    region: lisbonMetropolitanArea,
    center: [-9.1569, 38.6766] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Almada / Cova da Piedade / Pragal / Cacilhas",
      "Caparica / Trafaria",
      "Charneca da Caparica / Sobreda",
      "Costa da Caparica",
      "Laranjeiro / Feijó",
    ],
  },
  {
    key: "Amadora",
    label: "Amadora" as const,
    region: lisbonMetropolitanArea,
    center: [-9.2308, 38.7578] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Águas Livres",
      "Alfragide / Venteira",
      "Encosta do Sol",
      "Falagueira / Venda Nova",
      "Mina de Água",
    ],
  },
  {
    key: "Barreiro",
    label: "Barreiro" as const,
    region: lisbonMetropolitanArea,
    center: [-9.0724, 38.6631] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Alto do Seixalinho / Santo André / Verderena",
      "Barreiro / Lavradio",
      "Santo António da Charneca / Palhais / Coina",
    ],
  },
  {
    key: "Cascais",
    label: "Cascais" as const,
    region: lisbonMetropolitanArea,
    center: [-9.4215, 38.6979] as [number, number],
    zoom: 11,
    neighborhoods: [
      "Alcabideche",
      "Carcavelos / Parede",
      "Cascais / Estoril",
      "São Domingos de Rana",
    ],
  },
  {
    key: "Loures",
    label: "Loures" as const,
    region: lisbonMetropolitanArea,
    center: [-9.1681, 38.8309] as [number, number],
    zoom: 11,
    neighborhoods: [
      "Bucelas / Fanhões / Lousa",
      "Camarate / Unhos / Apelação",
      "Loures",
      "Moscavide / Portela",
      "Sacavém / Prior Velho",
      "Santa Iria de Azóia / São João da Talha / Bobadela",
      "Santo Antão do Tojal / São Julião do Tojal",
      "Santo António dos Cavaleiros / Frielas",
    ],
  },
  {
    key: "Mafra",
    label: "Mafra" as const,
    region: lisbonMetropolitanArea,
    center: [-9.3276, 38.9379] as [number, number],
    zoom: 10,
    neighborhoods: [
      "Ericeira / Carvoeira / Santo Isidoro",
      "Mafra / Igreja Nova / Cheleiros",
      "Malveira / Milharado / São Miguel de Alcainça",
      "Venda do Pinheiro / Santo Estêvão das Galés",
      "Enxara do Bispo / Gradil / Vila Franca do Rosário / Azueira / Sobral da Abelheira / Encarnação",
    ],
  },
  {
    key: "Moita",
    label: "Moita" as const,
    region: lisbonMetropolitanArea,
    center: [-8.9904, 38.6508] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Alhos Vedros",
      "Baixa da Banheira / Vale da Amoreira",
      "Moita / Gaio-Rosário / Sarilhos Pequenos",
    ],
  },
  {
    key: "Montijo",
    label: "Montijo" as const,
    region: lisbonMetropolitanArea,
    center: [-8.9739, 38.7053] as [number, number],
    zoom: 10,
    neighborhoods: [
      "Montijo / Afonsoeiro",
      "Atalaia / Alto Estanqueiro-Jardia / Canha / Pegões / Sarilhos Grandes",
    ],
  },
  {
    key: "Odivelas",
    label: "Odivelas" as const,
    region: lisbonMetropolitanArea,
    center: [-9.1838, 38.7926] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Odivelas",
      "Pontinha / Famões",
      "Póvoa de Santo Adrião / Olival Basto",
      "Ramada / Caneças",
    ],
  },
  {
    key: "Oeiras",
    label: "Oeiras" as const,
    region: lisbonMetropolitanArea,
    center: [-9.3015, 38.6971] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Algés / Linda-a-Velha / Cruz Quebrada-Dafundo",
      "Barcarena / Porto Salvo",
      "Carnaxide / Queijas",
      "Oeiras / Paço de Arcos / Caxias",
    ],
  },
  {
    key: "Palmela",
    label: "Palmela" as const,
    region: lisbonMetropolitanArea,
    center: [-8.9013, 38.569] as [number, number],
    zoom: 10,
    neighborhoods: ["Palmela / Poceirão / Marateca", "Pinhal Novo", "Quinta do Anjo"],
  },
  {
    key: "Seixal",
    label: "Seixal" as const,
    region: lisbonMetropolitanArea,
    center: [-9.1015, 38.6401] as [number, number],
    zoom: 12,
    neighborhoods: [
      "Amora",
      "Corroios",
      "Fernão Ferro",
      "Seixal / Arrentela / Aldeia de Paio Pires",
    ],
  },
  {
    key: "Sesimbra",
    label: "Sesimbra" as const,
    region: lisbonMetropolitanArea,
    center: [-9.1015, 38.4445] as [number, number],
    zoom: 11,
    neighborhoods: ["Castelo / Santiago", "Quinta do Conde"],
  },
  {
    key: "Setúbal",
    label: "Setúbal" as const,
    region: lisbonMetropolitanArea,
    center: [-8.8901, 38.5244] as [number, number],
    zoom: 11,
    neighborhoods: [
      "Azeitão",
      "Gâmbia / Pontes / Alto da Guerra / Sado",
      "Setúbal Central",
      "Setúbal Nascente",
    ],
  },
  {
    key: "Sintra",
    label: "Sintra" as const,
    region: lisbonMetropolitanArea,
    center: [-9.3817, 38.8029] as [number, number],
    zoom: 10,
    neighborhoods: [
      "Agualva / Mira-Sintra",
      "Algueirão-Mem Martins",
      "Almargem do Bispo / Pero Pinheiro / Montelavar",
      "Cacém / São Marcos",
      "Casal de Cambra",
      "Colares / São João das Lampas / Terrugem",
      "Massamá / Monte Abraão",
      "Queluz / Belas",
      "Rio de Mouro",
      "Sintra",
    ],
  },
  {
    key: "Vila Franca de Xira",
    label: "Vila Franca de Xira" as const,
    region: lisbonMetropolitanArea,
    center: [-8.9897, 38.9553] as [number, number],
    zoom: 10,
    neighborhoods: [
      "Alhandra / São João dos Montes / Calhandriz",
      "Alverca do Ribatejo / Sobralinho",
      "Póvoa de Santa Iria / Forte da Casa",
      "Vialonga",
      "Vila Franca de Xira / Castanheira do Ribatejo / Cachoeiras",
    ],
  },
  {
    key: "Coimbra",
    label: "Coimbra" as const,
    region: coimbraRegion,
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
  {
    // Uninhabited nature reserve southeast of Madeira, so no real community
    // can be listed there. One neighborhood per island, north to south.
    key: "Ilhas Desertas",
    label: "Ilhas Desertas" as const,
    region: madeiraRegion,
    center: [-16.51, 32.5245] as [number, number],
    zoom: 11,
    neighborhoods: ["Ilhéu Chão", "Deserta Grande", "Bugio"],
    testOnly: true,
  },
] as const;

function isTestOnly(place: object) {
  return "testOnly" in place && place.testOnly === true;
}

function isVisible(place: object) {
  return showTestLocations || !isTestOnly(place);
}

export const locationRegions = allLocationRegions.filter((region) => isVisible(region));

export const cities = allCities.filter((city) => isVisible(city));

/** The cities the server renders: test cities only when the build turns them on. */
export const serverRenderedCities = allCities.filter(
  (city) => showTestLocationsInBuild || !isTestOnly(city),
);

/** Every city, including test ones; for build scripts that generate areas. */
export { allCities };

export type CityKey = (typeof allCities)[number]["key"];

export type LocationRegionKey = (typeof allLocationRegions)[number]["key"];

export function getCity(key: CityKey | string) {
  return cities.find((c) => c.key === key) ?? cities[0];
}

export function getLocationRegion(key: LocationRegionKey | string) {
  return locationRegions.find((region) => region.key === key) ?? locationRegions[0];
}

/**
 * The region of a known city, or undefined. Unlike getCity there is no Lisbon
 * fallback, so a hidden test city or an unknown city never matches a region.
 */
export function getCityRegionKey(cityKey: CityKey | string) {
  return cities.find((c) => c.key === cityKey)?.region;
}
