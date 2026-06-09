import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClientMock } = vi.hoisted(() => ({
  createSupabaseServerClientMock: vi.fn(),
}));

vi.mock("~/lib/supabase.server", () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

import { requireUser } from "./require-user.server";

describe("requireUser", () => {
  beforeEach(() => createSupabaseServerClientMock.mockReset());

  it("redirects anonymous users to login with the intended path", async () => {
    createSupabaseServerClientMock.mockReturnValue({
      headers: new Headers({ "Set-Cookie": "session=cleared" }),
      supabase: {
        auth: {
          getUser: vi.fn().mockResolvedValue({
            data: { user: null },
            error: { message: "No session" },
          }),
        },
      },
    });

    const response = await requireUser(
      new Request("https://kintra.example/submissions/new"),
      "/submissions/new",
    ).catch((error: unknown) => error);

    expect(response).toBeInstanceOf(Response);
    expect((response as Response).status).toBe(302);
    expect((response as Response).headers.get("Location")).toBe(
      "/pt/login?next=%2Fsubmissions%2Fnew",
    );
    expect((response as Response).headers.get("Set-Cookie")).toBe(
      "session=cleared",
    );
  });

  it("returns the verified user and request-bound client", async () => {
    const user = { id: "user-1" };
    const supabase = {
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user },
          error: null,
        }),
      },
    };
    createSupabaseServerClientMock.mockReturnValue({
      headers: new Headers(),
      supabase,
    });

    await expect(
      requireUser(
        new Request("https://kintra.example/submissions"),
        "/submissions",
      ),
    ).resolves.toMatchObject({ supabase, user });
  });
});
