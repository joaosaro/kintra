import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import type { OrganizationDetail } from "~/lib/organizations/types";
import { OrganizationProfile } from "./components/organization-profile";

vi.mock("~/features/discovery/components/discovery-map", () => ({
  DiscoveryMap: () => <div aria-label="Map of Lisbon" />,
}));

const mockOrganization: OrganizationDetail = {
  slug: "rizoma-cooperative",
  name: "Rizoma Cooperative",
  acronym: "Rizoma",
  primaryCategory: "food",
  categories: ["Food", "Community"],
  neighborhood: "Arroios",
  city: "Lisbon",
  shortDescription: "Community kitchen and cooperative grocery.",
  description: "Community kitchen, cooperative grocery, and gatherings around sustainable food.",
  activityLabel: "Open now",
  hoursLabel: "Closes at 19:00",
  address: "Rua Leite de Vasconcelos 10A",
  postalCode: "1900-154 Lisbon",
  websiteUrl: "https://rizoma.coop",
  email: "hello@rizoma.coop",
  phone: "+351 912 345 678",
  location: { latitude: 38.7303, longitude: -9.1328 },
  tags: ["Local food", "Sustainability"],
  quote: "We believe fair, accessible, and sustainable food can transform people.",
  activities: [],
  supportOptions: [
    { id: "member", title: "Become a member", description: "Support the cooperative.", category: "food" },
  ],
  recommendations: [],
};

describe("OrganizationProfile", () => {
  it("renders practical information and participation options", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <OrganizationProfile organization={mockOrganization} />
        ),
      },
    ]);
    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.getByRole("heading", { name: "Rizoma Cooperative" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Practical information" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "How to help" })).toBeVisible();
  });
});
