import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { SubmissionForm } from "./submission-form";

describe("SubmissionForm image fields", () => {
  it("places the logo in about the group and numbers photos as section 04", () => {
    const Stub = createRoutesStub([
      {
        path: "/submissions/new",
        Component: () => <SubmissionForm />,
      },
    ]);

    render(<Stub initialEntries={["/submissions/new"]} />);

    const about = screen
      .getByRole("heading", { name: "About the group" })
      .closest("section");
    expect(about).not.toBeNull();
    expect(within(about!).getByLabelText("Name")).toBeVisible();
    expect(within(about!).getByLabelText("Logo")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Logo" })).not.toBeInTheDocument();

    const photos = screen.getByRole("heading", { name: "Photos" }).closest("section");
    expect(photos).not.toBeNull();
    expect(within(photos!).getByText("04")).toBeVisible();
    expect(within(photos!).getByLabelText("Photos")).toBeInTheDocument();
  });
});
