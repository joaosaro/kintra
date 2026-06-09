import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { OrganizationSummary } from "~/lib/organizations/types";
import { useLeafletMap } from "./use-leaflet-map";

const mockOrganizations: OrganizationSummary[] = [
  {
    slug: "rizoma-cooperative",
    name: "Rizoma Cooperative",
    primaryCategory: "food",
    categories: ["Food"],
    neighborhood: "Arroios",
    city: "Lisbon",
    shortDescription: "Community kitchen.",
    location: { latitude: 38.7303, longitude: -9.1328 },
  },
  {
    slug: "bike-workshop",
    name: "Bike Workshop",
    primaryCategory: "mobility",
    categories: ["Mobility"],
    neighborhood: "Anjos",
    city: "Lisbon",
    shortDescription: "Community bike repairs.",
    location: { latitude: 38.7266, longitude: -9.1354 },
  },
];

const leaflet = vi.hoisted(() => {
  const markers = new Map<
    string,
    {
      addTo: ReturnType<typeof vi.fn>;
      bindTooltip: ReturnType<typeof vi.fn>;
      bringToFront: ReturnType<typeof vi.fn>;
      on: ReturnType<typeof vi.fn>;
      setRadius: ReturnType<typeof vi.fn>;
      setStyle: ReturnType<typeof vi.fn>;
    }
  >();
  const mapInstance = {
    attributionControl: { addAttribution: vi.fn() },
    on: vi.fn(),
    remove: vi.fn(),
  };
  const map = vi.fn(() => mapInstance);
  const geoJSON = vi.fn(() => ({ addTo: vi.fn() }));
  const circleMarker = vi.fn(
    (_coordinates: [number, number], options: { radius: number }) => {
      const marker = {
        addTo: vi.fn(),
        bindTooltip: vi.fn(),
        bringToFront: vi.fn(),
        on: vi.fn(),
        setRadius: vi.fn(),
        setStyle: vi.fn(),
      };
      marker.addTo.mockReturnValue(marker);
      marker.bindTooltip.mockReturnValue(marker);
      marker.on.mockReturnValue(marker);
      markers.set(String(options.radius) + markers.size, marker);
      return marker;
    },
  );
  return { circleMarker, geoJSON, map, mapInstance, markers };
});

vi.mock("leaflet", () => ({
  circleMarker: leaflet.circleMarker,
  geoJSON: leaflet.geoJSON,
  map: leaflet.map,
}));

function Harness({ selectedSlug }: { selectedSlug: string | null }) {
  const { isReady, mapElementRef } = useLeafletMap({
    organizations: mockOrganizations,
    selectedSlug,
    onSelect: vi.fn(),
  });
  return (
    <>
      <div ref={mapElementRef} />
      <span>{isReady ? "ready" : "loading"}</span>
    </>
  );
}

describe("useLeafletMap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    leaflet.markers.clear();
  });

  it("becomes ready after registering map interaction and removes the map", async () => {
    const { unmount } = render(
      <Harness selectedSlug="rizoma-cooperative" />,
    );

    expect(screen.getByText("loading")).toBeVisible();
    await screen.findByText("ready");
    expect(leaflet.mapInstance.on).toHaveBeenCalledWith(
      "click",
      expect.any(Function),
    );

    unmount();
    expect(leaflet.mapInstance.remove).toHaveBeenCalledOnce();
  });

  it("updates marker selection without recreating the map", async () => {
    const { rerender } = render(
      <Harness selectedSlug="rizoma-cooperative" />,
    );
    await screen.findByText("ready");

    rerender(<Harness selectedSlug="bike-workshop" />);

    await waitFor(() => {
      expect(leaflet.map).toHaveBeenCalledOnce();
      expect(
        [...leaflet.markers.values()].some(
          (marker) =>
            marker.setRadius.mock.calls.some(([radius]) => radius === 13),
        ),
      ).toBe(true);
    });
  });
});
