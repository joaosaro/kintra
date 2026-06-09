import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { UserProfile } from "./components/user-profile";

describe("UserProfile", () => {
  it("renders read-only account details with a formatted role", () => {
    const Stub = createRoutesStub([
      {
        id: "root",
        path: "/profile",
        Component: () => (
          <UserProfile
            profile={{
              email: "joao@example.com",
              name: "João Saro",
              role: "admin",
            }}
          />
        ),
      },
    ]);

    render(<Stub initialEntries={["/profile"]} />);

    expect(
      screen.getByRole("heading", { name: "Profile" }),
    ).toBeVisible();
    expect(screen.getByText("João Saro")).toBeVisible();
    expect(screen.getByText("joao@example.com")).toBeVisible();
    expect(screen.getByText("Admin")).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
