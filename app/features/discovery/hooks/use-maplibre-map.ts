import { useEffect, useRef, useState } from "react";

import { useCategories } from "~/lib/categories/use-categories";
import { palette } from "~/styles/theme.css";

import type { BoundaryFeatureCollection } from "./use-initiative-boundary";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import type { CategoryCatalog } from "~/lib/categories/catalog";
import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { InitiativeReferencePoint } from "~/lib/organizations/initiative-areas";
import type { OrganizationSummary } from "~/lib/organizations/types";

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const INITIATIVE_BOUNDARY_SOURCE_ID = "initiative-boundary";
const INITIATIVE_BOUNDARY_FILL_LAYER_ID = "initiative-boundary-fill";
const INITIATIVE_BOUNDARY_LINE_LAYER_ID = "initiative-boundary-line";
const INITIATIVE_REFERENCE_POINTS_SOURCE_ID = "initiative-reference-points";
const INITIATIVE_REFERENCE_POINT_HALO_LAYER_ID = "initiative-reference-point-halo";
const INITIATIVE_REFERENCE_POINT_CORE_LAYER_ID = "initiative-reference-point-core";
const AREA_LABEL_SOURCE_ID = "area-label";
const AREA_LABEL_LAYER_ID = "area-label";
const AREA_FOCUS_ZOOM = { city: 12, neighborhood: 14 } as const;
const ORGANIZATIONS_SOURCE_ID = "organizations";
const CLUSTER_LAYER_ID = "organization-clusters";
const CLUSTER_COUNT_LAYER_ID = "organization-cluster-count";
const POINT_LAYER_ID = "organization-points";

type LocatedOrganization = OrganizationSummary & {
  location: NonNullable<OrganizationSummary["location"]>;
};

type PointFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    slug: string;
    name: string;
    fill: string;
    stroke: string;
    markerSize: number;
    markerStrokeWidth: number;
    markerOpacity: number;
  };
};

type OrganizationFeatureCollection = {
  type: "FeatureCollection";
  features: PointFeature[];
};

type ReferencePointFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    haloColor: string;
    haloOpacity: number;
    haloSize: number;
    coreColor: string;
    coreOpacity: number;
    coreSize: number;
  };
};

type ReferencePointFeatureCollection = {
  type: "FeatureCollection";
  features: ReferencePointFeature[];
};

/** The name written on the selected entry's area. */
export type AreaLabel = {
  coordinates: [number, number];
  text: string;
};

type AreaLabelFeatureCollection = {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: { text: string };
  }>;
};

type MapViewport = {
  center: [number, number];
  zoom: number;
};

function getLocatedOrganizations(organizations: OrganizationSummary[]): LocatedOrganization[] {
  return organizations.filter(
    (organization): organization is LocatedOrganization => organization.location !== null,
  );
}

function fallbackCenter(organizations: OrganizationSummary[]): [number, number] {
  const firstWithLocation = getLocatedOrganizations(organizations)[0];

  return firstWithLocation
    ? [firstWithLocation.location.longitude, firstWithLocation.location.latitude]
    : [-9.1393, 38.7223];
}

function getFocusedMarkerState(focus: DiscoveryMapFocus, slug: string) {
  if (focus.type === "space" && focus.slug === slug) {
    return "selected";
  }

  if (focus.type === "umbrella_group" && focus.childSlugs.includes(slug)) {
    return "grouped";
  }

  return "normal";
}

function getFocusedLocatedOrganizations(
  organizations: OrganizationSummary[],
  focus: DiscoveryMapFocus,
) {
  const locatedOrganizations = getLocatedOrganizations(organizations);

  if (focus.type === "space") {
    return locatedOrganizations.filter((organization) => organization.slug === focus.slug);
  }

  if (focus.type === "umbrella_group") {
    const childSlugs = new Set(focus.childSlugs);

    return locatedOrganizations.filter((organization) => childSlugs.has(organization.slug));
  }

  return locatedOrganizations;
}

/**
 * The located entries to draw. A focused umbrella shows only its own spaces, so
 * they cluster among themselves instead of disappearing into mixed clusters;
 * when none of them can be mapped, everything stays.
 */
function getMappedOrganizations(organizations: OrganizationSummary[], focus: DiscoveryMapFocus) {
  if (focus.type === "umbrella_group") {
    const members = getFocusedLocatedOrganizations(organizations, focus);

    if (members.length > 0) {
      return members;
    }
  }

  return getLocatedOrganizations(organizations);
}

function spreadCoordinates(
  organization: LocatedOrganization,
  index: number,
  total: number,
): [number, number] {
  if (total === 1) {
    return [organization.location.longitude, organization.location.latitude];
  }

  const ringIndex = Math.floor(index / 6);
  const slotIndex = index % 6;
  const angle = (slotIndex / 6) * Math.PI * 2;
  const radiusMeters = 14 + ringIndex * 10;
  const latitudeRadians = (organization.location.latitude * Math.PI) / 180;
  const latitudeOffset = (radiusMeters / 111_320) * Math.sin(angle);
  const longitudeOffset =
    (radiusMeters / (111_320 * Math.max(Math.cos(latitudeRadians), 0.2))) * Math.cos(angle);

  return [
    organization.location.longitude + longitudeOffset,
    organization.location.latitude + latitudeOffset,
  ];
}

function organizationsToFeatureCollection(
  organizations: OrganizationSummary[],
  focus: DiscoveryMapFocus,
  ringAreaPins: boolean,
  getCategory: CategoryCatalog["get"],
): OrganizationFeatureCollection {
  const duplicates = new Map<string, LocatedOrganization[]>();

  getMappedOrganizations(organizations, focus).forEach((organization) => {
    const key = `${organization.location.latitude}:${organization.location.longitude}`;
    const group = duplicates.get(key);

    if (group) {
      group.push(organization);

      return;
    }

    duplicates.set(key, [organization]);
  });

  const features = Array.from(duplicates.values()).flatMap((group) => {
    const orderedGroup = [...group].sort((left, right) => left.slug.localeCompare(right.slug));

    return orderedGroup.map((organization, index) => {
      const category = getCategory(organization.primaryCategory);
      const markerState = getFocusedMarkerState(focus, organization.slug);
      const [longitude, latitude] = spreadCoordinates(organization, index, orderedGroup.length);
      const coordinates: [number, number] = [longitude, latitude];

      // Entries shown by area sit at its center. On the main map they are hollow
      // rings; elsewhere a softer dot sets them apart from pins.
      const isArea = Boolean(organization.locationArea);
      const isRing = isArea && ringAreaPins;

      return {
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates,
        },
        properties: {
          slug: organization.slug,
          name: organization.name,
          fill: isRing ? palette.paper : category.tone,
          stroke: isRing ? category.tone : isArea ? palette.paper : category.text,
          markerOpacity: markerState !== "normal" || isRing ? 1 : isArea ? 0.55 : 0.86,
          markerSize: markerState === "selected" ? 13 : markerState === "grouped" ? 11.5 : 10,
          markerStrokeWidth:
            (markerState === "selected" ? 4 : markerState === "grouped" ? 3 : 2) +
            (isRing ? 1.5 : 0),
        },
      };
    });
  });

  return {
    type: "FeatureCollection",
    features,
  };
}

function referencePointsToFeatureCollection(
  referencePoints: InitiativeReferencePoint[],
): ReferencePointFeatureCollection {
  return {
    type: "FeatureCollection",
    features: referencePoints.map((point) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: point.coordinates,
      },
      properties: {
        haloColor: palette.accent,
        haloOpacity: 0.22,
        haloSize: point.certainty === "approximate" ? 22 : 10,
        coreColor: palette.accent,
        coreOpacity: 0.46,
        coreSize: point.certainty === "approximate" ? 6.5 : 7,
      },
    })),
  };
}

function areaLabelToFeatureCollection(label: AreaLabel | null): AreaLabelFeatureCollection {
  return {
    type: "FeatureCollection",
    features: label
      ? [
          {
            type: "Feature",
            geometry: { type: "Point", coordinates: label.coordinates },
            properties: { text: label.text },
          },
        ]
      : [],
  };
}

function addAreaLabelLayer(map: MapLibreMap) {
  map.addSource(AREA_LABEL_SOURCE_ID, {
    type: "geojson",
    data: areaLabelToFeatureCollection(null),
  });

  map.addLayer({
    id: AREA_LABEL_LAYER_ID,
    type: "symbol",
    source: AREA_LABEL_SOURCE_ID,
    layout: {
      "text-allow-overlap": true,
      "text-anchor": "top",
      "text-field": ["get", "text"],
      "text-font": ["Noto Sans Bold"],
      "text-offset": [0, 0.4],
      "text-size": 13,
    },
    paint: {
      "text-color": palette.accentStrong,
      "text-halo-color": palette.paper,
      "text-halo-width": 2,
    },
  });
}

function addOrganizationLayers(map: MapLibreMap, data: OrganizationFeatureCollection) {
  map.addSource(ORGANIZATIONS_SOURCE_ID, {
    type: "geojson",
    data,
    cluster: true,
    clusterMaxZoom: 15,
    clusterRadius: 48,
  });

  map.addLayer({
    id: CLUSTER_LAYER_ID,
    type: "circle",
    source: ORGANIZATIONS_SOURCE_ID,
    filter: ["has", "point_count"],
    paint: {
      "circle-color": palette.ink,
      "circle-opacity": 0.92,
      "circle-radius": ["step", ["get", "point_count"], 18, 8, 22, 20, 28],
      "circle-stroke-color": palette.paper,
      "circle-stroke-width": 2,
    },
  });

  map.addLayer({
    id: CLUSTER_COUNT_LAYER_ID,
    type: "symbol",
    source: ORGANIZATIONS_SOURCE_ID,
    filter: ["has", "point_count"],
    layout: {
      "text-field": ["get", "point_count_abbreviated"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 12,
    },
    paint: {
      "text-color": palette.paper,
    },
  });

  map.addLayer({
    id: POINT_LAYER_ID,
    type: "circle",
    source: ORGANIZATIONS_SOURCE_ID,
    filter: ["!", ["has", "point_count"]],
    paint: {
      "circle-color": ["get", "fill"],
      "circle-opacity": ["get", "markerOpacity"],
      "circle-radius": ["get", "markerSize"],
      "circle-stroke-color": ["get", "stroke"],
      "circle-stroke-width": ["get", "markerStrokeWidth"],
    },
  });
}

function addInitiativeBoundaryLayers(
  map: MapLibreMap,
  boundary: BoundaryFeatureCollection | null,
  referencePoints: ReferencePointFeatureCollection,
) {
  map.addSource(INITIATIVE_BOUNDARY_SOURCE_ID, {
    type: "geojson",
    data:
      boundary ??
      ({
        type: "FeatureCollection",
        features: [],
      } as BoundaryFeatureCollection),
  });

  map.addLayer({
    id: INITIATIVE_BOUNDARY_FILL_LAYER_ID,
    type: "fill",
    source: INITIATIVE_BOUNDARY_SOURCE_ID,
    paint: {
      "fill-color": palette.accent,
      "fill-opacity": 0.18,
    },
  });

  map.addLayer({
    id: INITIATIVE_BOUNDARY_LINE_LAYER_ID,
    type: "line",
    source: INITIATIVE_BOUNDARY_SOURCE_ID,
    paint: {
      "line-color": palette.accent,
      "line-opacity": 0.5,
      "line-width": 2,
    },
  });

  map.addSource(INITIATIVE_REFERENCE_POINTS_SOURCE_ID, {
    type: "geojson",
    data: referencePoints,
  });

  map.addLayer({
    id: INITIATIVE_REFERENCE_POINT_HALO_LAYER_ID,
    type: "circle",
    source: INITIATIVE_REFERENCE_POINTS_SOURCE_ID,
    paint: {
      "circle-color": ["get", "haloColor"],
      "circle-opacity": ["get", "haloOpacity"],
      "circle-radius": ["get", "haloSize"],
      "circle-blur": 0.95,
    },
  });

  map.addLayer({
    id: INITIATIVE_REFERENCE_POINT_CORE_LAYER_ID,
    type: "circle",
    source: INITIATIVE_REFERENCE_POINTS_SOURCE_ID,
    paint: {
      "circle-color": ["get", "coreColor"],
      "circle-opacity": ["get", "coreOpacity"],
      "circle-radius": ["get", "coreSize"],
      "circle-blur": 0.55,
    },
  });
}

function getOrganizationsSource(map: MapLibreMap): GeoJSONSource | null {
  const source = map.getSource(ORGANIZATIONS_SOURCE_ID);

  if (!source) {
    return null;
  }

  return source as GeoJSONSource;
}

function getInitiativeBoundarySource(map: MapLibreMap): GeoJSONSource | null {
  const source = map.getSource(INITIATIVE_BOUNDARY_SOURCE_ID);

  if (!source) {
    return null;
  }

  return source as GeoJSONSource;
}

function getAreaLabelSource(map: MapLibreMap): GeoJSONSource | null {
  const source = map.getSource(AREA_LABEL_SOURCE_ID);

  if (!source) {
    return null;
  }

  return source as GeoJSONSource;
}

function getInitiativeReferencePointsSource(map: MapLibreMap): GeoJSONSource | null {
  const source = map.getSource(INITIATIVE_REFERENCE_POINTS_SOURCE_ID);

  if (!source) {
    return null;
  }

  return source as GeoJSONSource;
}

export function useMapLibreMap({
  areaLabel = null,
  initiativeBoundary = null,
  initiativeReferencePoints = [],
  organizations,
  focus,
  onSelect,
  compact = false,
  mapCenter,
  mapZoom,
  autoFitBounds = true,
  focusOffset,
}: {
  areaLabel?: AreaLabel | null;
  initiativeBoundary?: BoundaryFeatureCollection | null;
  initiativeReferencePoints?: InitiativeReferencePoint[];
  organizations: OrganizationSummary[];
  focus: DiscoveryMapFocus;
  onSelect: (slug: string) => void;
  compact?: boolean;
  mapCenter?: [number, number];
  mapZoom?: number;
  autoFitBounds?: boolean;
  /** Pixel offset applied when flying to a single selected organization. */
  focusOffset?: [number, number];
}) {
  const mapElementRef = useRef<HTMLDivElement>(null);
  const categories = useCategories();
  const getCategoryRef = useRef(categories.get);
  const mapRef = useRef<MapLibreMap | null>(null);
  const initialOrganizationsRef = useRef(organizations);
  const initialMapCenterRef = useRef(mapCenter);
  const initialMapZoomRef = useRef(mapZoom);
  const onSelectRef = useRef(onSelect);
  const previousFocusRef = useRef<DiscoveryMapFocus>(focus);
  const previousOrganizationsRef = useRef(organizations);
  const previousViewportRef = useRef<MapViewport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [readyMap, setReadyMap] = useState<MapLibreMap | null>(null);
  const mapLongitude = mapCenter?.[0];
  const mapLatitude = mapCenter?.[1];

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Map init — runs once per compact change, never on organizations/query changes.
  useEffect(() => {
    let disposed = false;

    async function mount() {
      if (!mapElementRef.current || mapRef.current) {
        return;
      }

      try {
        const { Map } = await import("maplibre-gl");

        if (disposed || !mapElementRef.current) {
          return;
        }

        const center =
          initialMapCenterRef.current ?? fallbackCenter(initialOrganizationsRef.current);
        const zoom = initialMapZoomRef.current ?? (compact ? 12 : 13);

        const map = new Map({
          attributionControl: { compact: true },
          center,
          container: mapElementRef.current,
          maxZoom: 17,
          minZoom: 3,
          style: OPENFREEMAP_STYLE,
          zoom,
        });
        mapRef.current = map;
        let loaded = false;

        map.once("load", () => {
          loaded = true;
          addInitiativeBoundaryLayers(
            map,
            initiativeBoundary,
            referencePointsToFeatureCollection(initiativeReferencePoints),
          );
          addAreaLabelLayer(map);
          addOrganizationLayers(
            map,
            organizationsToFeatureCollection(
              initialOrganizationsRef.current,
              { type: "none" },
              !compact,
              getCategoryRef.current,
            ),
          );

          map.on("click", CLUSTER_LAYER_ID, (event) => {
            const clusterFeature = event.features?.[0];
            const source = getOrganizationsSource(map);

            if (
              !source ||
              !clusterFeature ||
              clusterFeature.geometry.type !== "Point" ||
              typeof clusterFeature.properties?.cluster_id !== "number"
            ) {
              return;
            }

            void source
              .getClusterExpansionZoom(clusterFeature.properties.cluster_id)
              .then((zoomLevel) => {
                if (!mapRef.current) {
                  return;
                }

                map.easeTo({
                  center: clusterFeature.geometry.coordinates as [number, number],
                  zoom: zoomLevel,
                  duration: 500,
                });
              });
          });

          map.on("click", POINT_LAYER_ID, (event) => {
            const pointFeature = event.features?.[0];
            const slug = pointFeature?.properties?.slug;

            if (typeof slug !== "string") {
              return;
            }

            onSelectRef.current(slug);
          });

          map.on("mouseenter", CLUSTER_LAYER_ID, () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", CLUSTER_LAYER_ID, () => {
            map.getCanvas().style.cursor = "";
          });
          map.on("mouseenter", POINT_LAYER_ID, () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", POINT_LAYER_ID, () => {
            map.getCanvas().style.cursor = "";
          });

          if (!disposed) {
            setIsReady(true);
            setReadyMap(map);
          }
        });
        map.once("error", () => {
          if (!disposed && !loaded) {
            setError("Map details could not be loaded.");
          }
        });
      } catch {
        if (!disposed) {
          setError("Map details could not be loaded.");
        }
      }
    }

    void mount();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      setIsReady(false);
      setReadyMap(null);
    };
    // Mount MapLibre once per layout. The boundary and reference points only seed the first render;
    // the effect that syncs them below keeps them up to date.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact]);

  useEffect(() => {
    if (!isReady || !mapRef.current) {
      return;
    }

    getOrganizationsSource(mapRef.current)?.setData(
      organizationsToFeatureCollection(organizations, focus, !compact, categories.get),
    );
  }, [categories.get, compact, focus, isReady, organizations]);

  // The canvas can't be inspected, so end-to-end tests read what the map shows
  // from its element: the focus, how many entries are drawn, and whether every
  // focused entry is inside the view once the map stops moving.
  useEffect(() => {
    const map = mapRef.current;
    const element = mapElementRef.current;

    if (!isReady || !map || !element) {
      return;
    }

    const focused =
      focus.type === "none" ? [] : getFocusedLocatedOrganizations(organizations, focus);

    function report() {
      if (!map || !element) {
        return;
      }

      const bounds = map.getBounds();

      element.dataset.focus = focus.type;
      element.dataset.pointCount = String(getMappedOrganizations(organizations, focus).length);
      element.dataset.focusInView = String(
        focused.length > 0 &&
          focused.every((organization) =>
            bounds.contains([organization.location.longitude, organization.location.latitude]),
          ),
      );
    }

    report();
    map.on("moveend", report);

    return () => {
      map.off("moveend", report);
    };
  }, [focus, isReady, organizations]);

  useEffect(() => {
    if (!isReady || !mapRef.current) {
      return;
    }

    getAreaLabelSource(mapRef.current)?.setData(areaLabelToFeatureCollection(areaLabel));
  }, [areaLabel, isReady]);

  useEffect(() => {
    if (!isReady || !mapRef.current) {
      return;
    }

    getInitiativeBoundarySource(mapRef.current)?.setData(
      initiativeBoundary ??
        ({
          type: "FeatureCollection",
          features: [],
        } as BoundaryFeatureCollection),
    );
    getInitiativeReferencePointsSource(mapRef.current)?.setData(
      referencePointsToFeatureCollection(initiativeReferencePoints),
    );
  }, [initiativeBoundary, initiativeReferencePoints, isReady]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (mapLongitude === undefined || mapLatitude === undefined || !mapRef.current) {
      return;
    }

    mapRef.current.flyTo({
      center: [mapLongitude, mapLatitude],
      zoom: mapZoom ?? 13,
      duration: 800,
    });
  }, [isReady, mapLatitude, mapLongitude, mapZoom]);

  useEffect(() => {
    if (!isReady || !mapRef.current) {
      return;
    }

    const previousFocus = previousFocusRef.current;
    const organizationsChanged = previousOrganizationsRef.current !== organizations;

    if (organizationsChanged) {
      previousViewportRef.current = null;
    }

    // Remember the overview the visitor was looking at before their first
    // selection, so closing it (even after hopping between cards) returns there.
    if (focus.type !== "none" && previousFocus.type === "none") {
      const center = mapRef.current.getCenter();

      previousViewportRef.current = {
        center: [center.lng, center.lat],
        zoom: mapRef.current.getZoom(),
      };
    }
  }, [focus, isReady, organizations]);

  useEffect(() => {
    if (!isReady || !mapRef.current) {
      return;
    }

    const previousFocus = previousFocusRef.current;
    const organizationsChanged = previousOrganizationsRef.current !== organizations;

    const shouldRestorePreviousViewport =
      focus.type === "none" &&
      previousFocus.type !== "none" &&
      !organizationsChanged &&
      previousViewportRef.current !== null;

    if (shouldRestorePreviousViewport) {
      const previousViewport = previousViewportRef.current;

      if (!previousViewport) {
        previousFocusRef.current = focus;
        previousOrganizationsRef.current = organizations;

        return;
      }

      mapRef.current.flyTo({
        center: previousViewport.center,
        zoom: previousViewport.zoom,
        duration: 500,
      });
      previousViewportRef.current = null;
      previousFocusRef.current = focus;
      previousOrganizationsRef.current = organizations;

      return;
    }

    // autoFitBounds only governs fitting to the whole result set; an explicit
    // selection (a space or an umbrella group) always moves the map.
    if (!autoFitBounds && focus.type === "none") {
      previousFocusRef.current = focus;
      previousOrganizationsRef.current = organizations;

      return;
    }

    const locatedOrganizations = getFocusedLocatedOrganizations(organizations, focus);

    if (locatedOrganizations.length === 0) {
      return;
    }

    if (locatedOrganizations.length === 1) {
      const [organization] = locatedOrganizations;
      // On the main map, pull back far enough to show the whole area's circle.
      const areaLevel = compact ? null : organization.locationArea?.level;

      mapRef.current.flyTo({
        center: [organization.location.longitude, organization.location.latitude],
        zoom: areaLevel ? AREA_FOCUS_ZOOM[areaLevel] : Math.max(mapZoom ?? 13, 15),
        // Only pass offset when set: MapLibre merges options over its defaults,
        // so an explicit `undefined` replaces [0, 0] and its `.x` read throws.
        ...(focusOffset ? { offset: focusOffset } : {}),
        duration: 500,
      });
      previousFocusRef.current = focus;
      previousOrganizationsRef.current = organizations;

      return;
    }

    const longitudes = locatedOrganizations.map((organization) => organization.location.longitude);
    const latitudes = locatedOrganizations.map((organization) => organization.location.latitude);

    mapRef.current.fitBounds(
      [
        [Math.min(...longitudes), Math.min(...latitudes)],
        [Math.max(...longitudes), Math.max(...latitudes)],
      ],
      {
        duration: 500,
        maxZoom: mapZoom ?? 13,
        padding: compact ? 32 : 64,
      },
    );
    previousFocusRef.current = focus;
    previousOrganizationsRef.current = organizations;
  }, [autoFitBounds, compact, focus, focusOffset, isReady, mapZoom, organizations]);

  return { error, isReady, map: readyMap, mapElementRef };
}
