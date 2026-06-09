import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseServerClientMock } = vi.hoisted(() => ({
  createSupabaseServerClientMock: vi.fn(),
}));

vi.mock("~/lib/supabase.server", () => ({
  createSupabaseServerClient: createSupabaseServerClientMock,
}));

import { loader } from "./profile";

type QueryResult = {
  data: Record<string, unknown> | null;
  error: { message: string } | null;
};

function createQuery(result: QueryResult) {
  return {
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(result),
    select: vi.fn().mockReturnThis(),
  };
}

function createLoaderClient({
  profile = { data: { display_name: "Joao Saro" }, error: null },
  role = { data: { role: "admin" }, error: null },
  user = {
    email: "joao@example.com",
    id: "user-1",
  },
}: {
  profile?: QueryResult;
  role?: QueryResult;
  user?: { email: string; id: string } | null;
} = {}) {
  const profileQuery = createQuery(profile);
  const roleQuery = createQuery(role);
  const supabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user },
        error: user ? null : { message: "No session" },
      }),
    },
    from: vi.fn((table: string) => {
      if (table === "profiles") return profileQuery;
      if (table === "user_roles") return roleQuery;
      throw new Error(`Unexpected table: ${table}`);
    }),
  };

  return { profileQuery, roleQuery, supabase };
}

function loadProfile() {
  return loader({
    params: { locale: "pt" },
    request: new Request("https://kintra.example/pt/profile"),
  } as never);
}

describe("profile loader", () => {
  beforeEach(() => {
    createSupabaseServerClientMock.mockReset();
  });

  it("redirects anonymous visitors to login and preserves auth headers", async () => {
    const headers = new Headers({ "Set-Cookie": "session=cleared" });
    const { supabase } = createLoaderClient({ user: null });
    createSupabaseServerClientMock.mockReturnValue({ headers, supabase });

    const response = await loadProfile();

    expect(response).toBeInstanceOf(Response);
    expect((response as Response).status).toBe(302);
    expect((response as Response).headers.get("Location")).toBe(
      "/pt/login?next=%2Fpt%2Fprofile",
    );
    expect((response as Response).headers.get("Set-Cookie")).toBe(
      "session=cleared",
    );
  });

  it("loads the verified user's name, email, and role", async () => {
    const { profileQuery, roleQuery, supabase } = createLoaderClient();
    createSupabaseServerClientMock.mockReturnValue({
      headers: new Headers(),
      supabase,
    });

    const result = await loadProfile();

    expect(result).toMatchObject({
      data: {
        profile: {
          email: "joao@example.com",
          name: "Joao Saro",
          role: "admin",
        },
      },
    });
    expect(profileQuery.eq).toHaveBeenCalledWith("id", "user-1");
    expect(roleQuery.eq).toHaveBeenCalledWith("user_id", "user-1");
  });

  it("rejects a missing profile record", async () => {
    const headers = new Headers({ "Set-Cookie": "session=refreshed" });
    const { supabase } = createLoaderClient({
      profile: { data: null, error: null },
    });
    createSupabaseServerClientMock.mockReturnValue({
      headers,
      supabase,
    });

    const response = await loadProfile().catch((error: unknown) => error);

    expect(response).toBeInstanceOf(Response);
    expect((response as Response).status).toBe(500);
    expect((response as Response).headers.get("Set-Cookie")).toBe(
      "session=refreshed",
    );
  });

  it("rejects an invalid application role", async () => {
    const { supabase } = createLoaderClient({
      role: { data: { role: "owner" }, error: null },
    });
    createSupabaseServerClientMock.mockReturnValue({
      headers: new Headers(),
      supabase,
    });

    await expect(loadProfile()).rejects.toMatchObject({ status: 500 });
  });
});
