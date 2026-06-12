import { fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { organizationTestFixtures } from "~/lib/organizations/test-fixtures";
import { DiscoveryShell } from "./components/discovery-shell";

vi.mock("./components/discovery-map", () => ({
  DiscoveryMap: ({
    onCloseSelection,
    selectedOrganization,
  }: {
    onCloseSelection: () => void;
    selectedOrganization: { name: string } | null;
  }) => (
    <section aria-label="Map of Lisbon" data-testid="map-selection">
      {selectedOrganization?.name}
      {selectedOrganization && (
        <button type="button" onClick={onCloseSelection}>
          Close organization card
        </button>
      )}
    </section>
  ),
}));

describe("DiscoveryShell", () => {
  it("filters results and synchronizes selection", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <DiscoveryShell organizations={organizationTestFixtures} isAuthenticated={false} savedSlugs={[]} />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Rizoma" },
    });

    expect(screen.getByRole("link", { name: "Rizoma Cooperative" })).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "Bike Workshop" }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Select Rizoma Cooperative" }),
    );
    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Rizoma Cooperative",
    );
  });

  it("provides named search, map, and results regions", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <DiscoveryShell organizations={organizationTestFixtures} isAuthenticated={false} savedSlugs={[]} />
        ),
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.getByRole("search", { name: "Discover organizations" }),
    ).toBeVisible();
    expect(
      screen.getByRole("region", { name: "Map of Lisbon" }),
    ).toBeVisible();
    expect(
      screen.getByRole("complementary", { name: "Organization results" }),
    ).toBeVisible();
  });

  it("clears the map organization card when it is closed", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <DiscoveryShell
            organizations={organizationTestFixtures}
            isAuthenticated={false}
            savedSlugs={[]}
          />
        ),
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Rizoma Cooperative",
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Close organization card" }),
    );
    expect(screen.getByTestId("map-selection")).toBeEmptyDOMElement();
  });
});
