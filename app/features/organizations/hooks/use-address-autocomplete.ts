import { useRef, useState } from "react";

export type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    country?: string;
  };
};

export function formatSuggestion(feature: PhotonFeature): string {
  const properties = feature.properties;
  const parts: string[] = [];

  if (properties.name && properties.name !== properties.street) {
    parts.push(properties.name);
  }

  if (properties.street) {
    parts.push(
      properties.housenumber ? `${properties.street} ${properties.housenumber}` : properties.street,
    );
  }

  if (properties.city || properties.district) {
    parts.push((properties.city ?? properties.district)!);
  }

  if (properties.country) {
    parts.push(properties.country);
  }

  return parts.filter(Boolean).join(", ");
}

export function getSuggestionKey(feature: PhotonFeature): string {
  return `${feature.geometry.coordinates.join(",")}-${formatSuggestion(feature)}`;
}

export function useAddressAutocomplete({
  initialAddress,
  initialLat,
  initialLng,
}: {
  initialAddress: string;
  initialLat: number | null;
  initialLng: number | null;
}) {
  const [address, setAddress] = useState(initialAddress);
  const [lat, setLat] = useState(initialLat != null ? String(initialLat) : "");
  const [lng, setLng] = useState(initialLng != null ? String(initialLng) : "");
  const [suggestions, setSuggestions] = useState<PhotonFeature[]>([]);
  const [open, setOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function search(query: string) {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (query.trim().length < 3) {
      setSuggestions([]);
      setOpen(false);

      return;
    }

    timerRef.current = setTimeout(async () => {
      try {
        const response = await fetch("/api/geocode/address", {
          body: JSON.stringify({ query }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });
        const data = await response.json();
        setSuggestions(data.features ?? []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
    }, 350);
  }

  function select(feature: PhotonFeature) {
    const [lon, selectedLat] = feature.geometry.coordinates;
    setAddress(formatSuggestion(feature));
    setLat(selectedLat.toFixed(6));
    setLng(lon.toFixed(6));
    setSuggestions([]);
    setOpen(false);
  }

  // Saving without coordinates shows the entry at its neighborhood or city center.
  function clearPin() {
    setLat("");
    setLng("");
  }

  return {
    address,
    clearPin,
    lat,
    lng,
    open,
    search,
    select,
    setAddress,
    setLat,
    setLng,
    setOpen,
    setShowMap,
    showMap,
    suggestions,
  };
}
