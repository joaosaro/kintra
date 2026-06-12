import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { organizationTestFixtures as organizationFixtures } from "~/lib/organizations/test-fixtures";

import { useMapLibreMap } from "./use-maplibre-map";

const maplibre = vi.hoisted(() => {
  const markers: Array<{
    addTo: ReturnType<typeof vi.fn>;
    element: HTMLElement;
    remove: ReturnType<typeof vi.fn>;
    setLngLat: ReturnType<typeof vi.fn>;
  }> = [];
  const mapInstance = {
    once: vi.fn((event: string, callback: () => void) => {
      if (event === "load") callback();
    }),
    remove: vi.fn(),
  };
  const Map = vi.fn(function MapMock() {
    return mapInstance;
  });
  const Marker = vi.fn(function MarkerMock({
    element,
  }: {
    element: HTMLElement;
  }) {
    const marker = {
      addTo: vi.fn(),
      element,
      remove: vi.fn(),
      setLngLat: vi.fn(),
    };
    marker.setLngLat.mockReturnValue(marker);
    marker.addTo.mockReturnValue(marker);
    markers.push(marker);
    return marker;
  });
  return { Map, Marker, mapInstance, markers };
});

vi.mock("maplibre-gl", () => ({
  Map: maplibre.Map,
  Marker: maplibre.Marker,
}));

function Harness({
  onSelect = vi.fn(),
  selectedSlug,
}: {
  onSelect?: (slug: string) => void;
  selectedSlug: string | null;
}) {
  const { error, isReady, mapElementRef } = useMapLibreMap({
    organizations: organizationFixtures,
    selectedSlug,
    onSelect,
  });
  return (
    <>
      <div ref={mapElementRef} />
      <span>{isReady ? "ready" : "loading"}</span>
      {error && <span>{error}</span>}
    </>
  );
}

describe("useMapLibreMap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    maplibre.markers.length = 0;
  });

  it("initializes the OpenFreeMap street style and removes map resources", async () => {
    const { unmount } = render(
      <Harness selectedSlug="rizoma-cooperative" />,
    );

    await screen.findByText("ready");
    expect(maplibre.Map).toHaveBeenCalledWith(
      expect.objectContaining({
        center: [-9.1393, 38.7223],
        style: "https://tiles.openfreemap.org/styles/liberty",
        zoom: 13,
      }),
    );
    expect(maplibre.markers).toHaveLength(organizationFixtures.length);

    unmount();
    expect(
      maplibre.markers.every(
        (marker) => marker.remove.mock.calls.length === 1,
      ),
    ).toBe(true);
    expect(maplibre.mapInstance.remove).toHaveBeenCalledOnce();
  });

  it("forwards marker activation to the organization selection callback", async () => {
    const onSelect = vi.fn();
    render(
      <Harness
        onSelect={onSelect}
        selectedSlug="rizoma-cooperative"
      />,
    );

    await screen.findByText("ready");
    maplibre.markers[1].element.click();

    expect(onSelect).toHaveBeenCalledWith(organizationFixtures[1].slug);
  });

  it("updates marker selection without recreating the map", async () => {
    const { rerender } = render(
      <Harness selectedSlug="rizoma-cooperative" />,
    );
    await screen.findByText("ready");

    rerender(<Harness selectedSlug="bike-workshop" />);

    const selectedIndex = organizationFixtures.findIndex(
      (organization) => organization.slug === "bike-workshop",
    );

    await waitFor(() => {
      expect(maplibre.Map).toHaveBeenCalledOnce();
      expect(
        maplibre.markers[selectedIndex].element.dataset.selected,
      ).toBe("true");
      expect(maplibre.markers[0].element.dataset.selected).toBe("false");
    });
  });
});
