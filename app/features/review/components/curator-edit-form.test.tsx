import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import type { SubmissionRecord } from "~/lib/submissions/types";
import { CuratorEditForm } from "./curator-edit-form";

const submission: SubmissionRecord = {
  acronym: null,
  address: "",
  categories: [],
  category: "culture",
  city: "Lisbon",
  contactEmail: "hello@example.com",
  createdAt: "2026-06-12T00:00:00Z",
  description: "A community group.",
  id: "organization-1",
  latitude: null,
  locationVisibility: "neighborhood_only",
  logo: null,
  longitude: null,
  name: "Rizoma",
  neighborhood: "Anjos",
  publicPositionStatus: "unknown",
  publicPositionText: null,
  slug: "rizoma",
  sourceUrl: "https://example.com",
  status: "approved",
  submittedAt: "2026-06-12T00:00:00Z",
  submitterId: "user-1",
  submitterRelationship: "Member",
  supportingNote: null,
  updatedAt: "2026-06-12T00:00:00Z",
  websiteUrl: "https://example.com",
};

describe("CuratorEditForm image fields", () => {
  it("uses the shared logo and photo dropzones", () => {
    const Stub = createRoutesStub([
      {
        path: "/review/organization-1/edit",
        Component: () => <CuratorEditForm submission={submission} />,
      },
    ]);

    render(<Stub initialEntries={["/review/organization-1/edit"]} />);

    const about = screen
      .getByRole("heading", { name: "About the group" })
      .closest("section");
    expect(about).not.toBeNull();
    expect(within(about!).getByLabelText("Logo")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Logo" })).not.toBeInTheDocument();

    const photos = screen.getByRole("heading", { name: "Photos" }).closest("section");
    expect(photos).not.toBeNull();
    expect(within(photos!).getByLabelText("Photos")).toBeInTheDocument();
  });
});
