import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { getCategory } from "~/lib/organizations/fixtures";

import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

type OrganizationMarker = {
  element: HTMLButtonElement;
  marker: MapLibreMarker;
};

type LocatedOrganization = OrganizationSummary & {
  location: NonNullable<OrganizationSummary["location"]>;
};

function updateMarkerSelection(
  element: HTMLButtonElement,
  state: "normal" | "grouped" | "selected",
) {
  const selected = state === "selected";
  const grouped = state === "grouped";

  element.dataset.selected = String(selected);
  element.dataset.grouped = String(grouped);
  element.style.width = selected ? "26px" : grouped ? "23px" : "20px";
  element.style.height = selected ? "26px" : grouped ? "23px" : "20px";
  element.style.borderWidth = selected ? "4px" : grouped ? "3px" : "2px";
  element.style.opacity = state === "normal" ? "0.86" : "1";
  element.style.zIndex = selected ? "3" : grouped ? "2" : "1";
}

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

export function useMapLibreMap({
  organizations,
  focus,
  onSelect,
  compact = false,
  mapCenter,
  mapZoom,
  autoFitBounds = true,
}: {
  organizations: OrganizationSummary[];
  focus: DiscoveryMapFocus;
  onSelect: (slug: string) => void;
  compact?: boolean;
  mapCenter?: [number, number];
  mapZoom?: number;
  autoFitBounds?: boolean;
}) {
  const { t } = useTranslation();
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef(new Map<string, OrganizationMarker>());
  const MarkerRef = useRef<typeof MapLibreMarker | null>(null);
  const initialOrganizationsRef = useRef(organizations);
  const initialMapCenterRef = useRef(mapCenter);
  const initialMapZoomRef = useRef(mapZoom);
  const onSelectRef = useRef(onSelect);
  const focusRef = useRef(focus);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const mapLongitude = mapCenter?.[0];
  const mapLatitude = mapCenter?.[1];

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  // Map init — runs once per compact change, never on organizations/query changes.
  useEffect(() => {
    let disposed = false;
    const markers = markersRef.current;

    async function mount() {
      if (!mapElementRef.current || mapRef.current) {
        return;
      }

      try {
        const { Map, Marker } = await import("maplibre-gl");

        if (disposed || !mapElementRef.current) {
          return;
        }

        MarkerRef.current = Marker;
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
          if (!disposed) {
            setIsReady(true);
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
      markers.forEach(({ marker }) => marker.remove());
      markers.clear();
      mapRef.current?.remove();
      mapRef.current = null;
      setIsReady(false);
    };
  }, [compact]);

  // Marker sync — adds/removes markers when filtered organizations change.
  useEffect(() => {
    if (!isReady || !mapRef.current || !MarkerRef.current) {
      return;
    }

    const Marker = MarkerRef.current;
    const map = mapRef.current;

    const locatedOrganizations = getLocatedOrganizations(organizations);
    const visibleSlugs = new Set(locatedOrganizations.map((o) => o.slug));

    // Remove markers for orgs no longer in the filtered list.
    for (const [slug, { marker }] of markersRef.current) {
      if (!visibleSlugs.has(slug)) {
        marker.remove();
        markersRef.current.delete(slug);
      }
    }

    // Add markers for newly visible orgs.
    locatedOrganizations.forEach((organization) => {
      if (markersRef.current.has(organization.slug)) {
        return;
      }

      const category = getCategory(organization.primaryCategory);
      const element = document.createElement("button");
      element.type = "button";
      element.ariaLabel = t("Select {{name}}", { name: organization.name });
      element.title = organization.name;
      element.style.background = category.tone;
      element.style.borderColor = category.text;
      element.style.borderRadius = "999px";
      element.style.borderStyle = "solid";
      element.style.boxShadow = "0 3px 8px rgba(17, 24, 39, 0.28)";
      element.style.cursor = "pointer";
      element.style.padding = "0";
      updateMarkerSelection(element, getFocusedMarkerState(focusRef.current, organization.slug));
      element.addEventListener("click", () => {
        onSelectRef.current(organization.slug);
      });

      const marker = new Marker({ element })
        .setLngLat([organization.location.longitude, organization.location.latitude])
        .addTo(map);

      markersRef.current.set(organization.slug, { element, marker });
    });
  }, [isReady, organizations, t]);

  useEffect(() => {
    markersRef.current.forEach(({ element }, slug) => {
      updateMarkerSelection(element, getFocusedMarkerState(focus, slug));
    });
  }, [focus]);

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

    if (!autoFitBounds) {
      return;
    }

    const locatedOrganizations = getFocusedLocatedOrganizations(organizations, focus);

    if (locatedOrganizations.length === 0) {
      return;
    }

    if (locatedOrganizations.length === 1) {
      const [organization] = locatedOrganizations;

      mapRef.current.flyTo({
        center: [organization.location.longitude, organization.location.latitude],
        zoom: Math.max(mapZoom ?? 13, 14),
        duration: 500,
      });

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
  }, [autoFitBounds, compact, focus, isReady, mapZoom, organizations]);

  return { error, isReady, mapElementRef };
}
