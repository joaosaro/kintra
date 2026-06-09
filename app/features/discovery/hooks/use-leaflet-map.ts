import { useEffect, useRef, useState } from "react";
import type { CircleMarker, Map as LeafletMap } from "leaflet";
import { feature } from "topojson-client";
import type {
  GeometryCollection,
  Topology,
} from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import type { OrganizationSummary } from "~/lib/organizations/types";
import { getCategory } from "~/lib/organizations/fixtures";

const topology = worldAtlas as unknown as Topology<{
  countries: GeometryCollection;
}>;
const countries = feature(topology, topology.objects.countries);

export function useLeafletMap({
  organizations,
  selectedSlug,
  onSelect,
  compact = false,
}: {
  organizations: OrganizationSummary[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  compact?: boolean;
}) {
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef(new Map<string, CircleMarker>());
  const onSelectRef = useRef(onSelect);
  const [isReady, setIsReady] = useState(false);
  onSelectRef.current = onSelect;

  useEffect(() => {
    let disposed = false;
    async function mount() {
      if (!mapElementRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (disposed || !mapElementRef.current) return;
      const map = L.map(mapElementRef.current, {
        center: [38.7223, -9.1393],
        zoom: compact ? 12 : 13,
        minZoom: 3,
        maxZoom: 17,
        zoomControl: true,
        attributionControl: true,
      });
      L.geoJSON(countries, {
        interactive: false,
        style: {
          color: "#bbb5aa",
          fillColor: "#f1eee6",
          fillOpacity: 1,
          opacity: 0.8,
          weight: 0.7,
        },
      }).addTo(map);
      map.attributionControl.addAttribution(
        "Natural Earth via world-atlas",
      );
      mapRef.current = map;
      organizations.forEach((organization) => {
        if (!organization.location) return;
        const color = getCategory(organization.primaryCategory);
        const marker = L.circleMarker(
          [organization.location.latitude, organization.location.longitude],
          {
            radius: organization.slug === selectedSlug ? 13 : 10,
            color: organization.slug === selectedSlug ? "#111827" : color.text,
            fillColor: color.tone,
            fillOpacity: 1,
            weight: organization.slug === selectedSlug ? 4 : 2,
          },
        )
          .addTo(map)
          .bindTooltip(organization.name, { direction: "top" })
          .on("click", () => onSelectRef.current(organization.slug));
        markersRef.current.set(organization.slug, marker);
      });
      map.on("click", () => undefined);
      setIsReady(true);
    }
    void mount();
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, [compact, organizations]);

  useEffect(() => {
    markersRef.current.forEach((marker, slug) => {
      const organization = organizations.find((item) => item.slug === slug);
      if (!organization) return;
      const color = getCategory(organization.primaryCategory);
      const selected = slug === selectedSlug;
      marker.setRadius(selected ? 13 : 10);
      marker.setStyle({
        color: selected ? "#111827" : color.text,
        weight: selected ? 4 : 2,
      });
      if (selected) marker.bringToFront();
    });
  }, [organizations, selectedSlug]);

  return { mapElementRef, isReady };
}
