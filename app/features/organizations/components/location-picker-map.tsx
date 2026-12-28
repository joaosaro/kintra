import { useEffect, useRef, useState } from "react";

import { palette } from "~/styles/theme.css";

import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import type { MapStartView } from "~/lib/organizations/map-start-view";

const LISBON: [number, number] = [-9.1393, 38.7223];
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const MARKER_COLOR = palette.accent;

export function LocationPickerMap({
  className,
  lat,
  lng,
  onChange,
  startView = null,
}: {
  className: string;
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
  /** Where to open when there are no coordinates yet, e.g. the chosen neighborhood. */
  startView?: MapStartView | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<MapLibreMarker | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const parsedLat = parseFloat(lat);
  const parsedLng = parseFloat(lng);
  const hasCoords = !isNaN(parsedLat) && !isNaN(parsedLng);

  useEffect(() => {
    let cancelled = false;
    const center: [number, number] = hasCoords
      ? [parsedLng, parsedLat]
      : (startView?.center ?? LISBON);

    async function mount() {
      if (!containerRef.current) {
        return;
      }

      const { Map, Marker } = await import("maplibre-gl");

      if (cancelled || !containerRef.current) {
        return;
      }

      const map = new Map({
        attributionControl: { compact: true },
        center,
        container: containerRef.current,
        style: MAP_STYLE,
        zoom: hasCoords ? 15 : (startView?.zoom ?? 13),
      });
      const marker = new Marker({ color: MARKER_COLOR, draggable: true })
        .setLngLat(center)
        .addTo(map);
      mapRef.current = map;
      markerRef.current = marker;

      marker.on("dragend", () => {
        const lngLat = marker.getLngLat();
        onChange(lngLat.lat.toFixed(6), lngLat.lng.toFixed(6));
      });

      map.on("click", (event) => {
        marker.setLngLat(event.lngLat);
        onChange(event.lngLat.lat.toFixed(6), event.lngLat.lng.toFixed(6));
      });

      map.on("load", () => {
        if (cancelled) {
          return;
        }

        setIsLoaded(true);
      });

      window.requestAnimationFrame(() => map.resize());
    }

    void mount();

    return () => {
      cancelled = true;
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // Mount MapLibre once. Coordinate updates are synchronized by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLoaded || !hasCoords || !mapRef.current || !markerRef.current) {
      return;
    }

    const center: [number, number] = [parsedLng, parsedLat];
    markerRef.current.setLngLat(center);
    mapRef.current.flyTo({ center, zoom: 15, duration: 600 });
  }, [isLoaded, parsedLat, parsedLng, hasCoords]);

  // With no coordinates yet, follow the neighborhood or city as the user changes it.
  const startLng = startView?.center[0];
  const startLat = startView?.center[1];
  const startZoom = startView?.zoom;

  useEffect(() => {
    if (
      !isLoaded ||
      hasCoords ||
      startLng === undefined ||
      startLat === undefined ||
      !mapRef.current ||
      !markerRef.current
    ) {
      return;
    }

    const center: [number, number] = [startLng, startLat];
    markerRef.current.setLngLat(center);
    mapRef.current.flyTo({ center, zoom: startZoom, duration: 600 });
  }, [isLoaded, hasCoords, startLng, startLat, startZoom]);

  return <div ref={containerRef} className={className} data-replay="hide" />;
}
