import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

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
  afterEach(() => {
    vi.unstubAllGlobals();
  });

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

    const results = screen.getByRole("complementary", {
      name: "Organization results",
    });
    expect(within(results).getByText("Rizoma Cooperative")).toBeVisible();
    expect(
      within(results).queryByText("Bike Workshop"),
    ).not.toBeInTheDocument();

    const selectButton = screen.getByRole("button", {
      name: "Show Rizoma Cooperative on map",
    });
    expect(selectButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(selectButton);
    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Rizoma Cooperative",
    );
  });

  it("switches to the selected organization on the mobile map", () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        addEventListener: vi.fn(),
        matches: true,
        media: "(max-width: 900px)",
        removeEventListener: vi.fn(),
      })),
    );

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

    expect(screen.queryByTestId("map-selection")).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Show Bike Workshop on map" }),
    );

    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Bike Workshop",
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

  it("keeps profile navigation separate from map selection", () => {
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

    const bikeRow = screen
      .getByRole("heading", { name: "Bike Workshop" })
      .closest("article");
    expect(bikeRow).not.toBeNull();

    const profileLink = within(bikeRow as HTMLElement).getByRole("link", {
      name: "View profile",
    });
    expect(profileLink).toHaveAttribute(
      "href",
      "/en/organizations/bike-workshop",
    );
    expect(
      within(bikeRow as HTMLElement).queryByRole("link", {
        name: "Bike Workshop",
      }),
    ).not.toBeInTheDocument();
  });

  it("selects the first result that can be shown on the map", () => {
    const organizations = [
      { ...organizationTestFixtures[0], location: null },
      organizationTestFixtures[1],
    ];
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <DiscoveryShell
            organizations={organizations}
            isAuthenticated={false}
            savedSlugs={[]}
          />
        ),
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.queryByRole("button", {
        name: "Show Rizoma Cooperative on map",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Show Machine Cultural Association on map",
      }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Machine Cultural Association",
    );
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
