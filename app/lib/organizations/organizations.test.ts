import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  getOrganizationBySlug,
  listOrganizations,
} from "./organizations";

function makeSupabase(data: unknown, error: unknown = null) {
  const terminal = {
    then: undefined,
    order: vi.fn().mockResolvedValue({ data, error }),
    maybeSingle: vi.fn().mockResolvedValue({ data, error }),
  };
  const chain = {
    select: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue(terminal),
      or: vi.fn().mockReturnValue(terminal),
      order: terminal.order,
    }),
  };
  return {
    from: vi.fn().mockReturnValue(chain),
  } as unknown as SupabaseClient;
}

describe("organization repository", () => {
  it("returns organizations from the database", async () => {
    const rows = [
      {
        slug: "rizoma-cooperative",
        name: "Rizoma Cooperative",
        primary_category: "food",
        categories: ["Food", "Community"],
        neighborhood: "Arroios",
        city: "Lisbon",
        short_description: "Community kitchen and cooperative grocery.",
        latitude: 38.7303,
        longitude: -9.1328,
      },
    ];
    const supabase = makeSupabase(rows);
    const result = await listOrganizations(supabase);

    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("rizoma-cooperative");
    expect(result[0].location.latitude).toBe(38.7303);
  });

  it("returns an organization detail by slug", async () => {
    const row = {
      slug: "rizoma-cooperative",
      name: "Rizoma Cooperative",
      acronym: "Rizoma",
      primary_category: "food",
      categories: ["Food"],
      neighborhood: "Arroios",
      city: "Lisbon",
      short_description: "Community kitchen.",
      description: "Community kitchen and cooperative grocery.",
      activity_label: "Open now",
      hours_label: "Closes at 19:00",
      address: "Rua Leite de Vasconcelos 10A",
      postal_code: "1900-154 Lisbon",
      website_url: "https://rizoma.coop",
      email: "hello@rizoma.coop",
      phone: "+351 912 345 678",
      latitude: 38.7303,
      longitude: -9.1328,
      tags: ["Local food"],
      quote: "Fair food transforms communities.",
      activities: [],
      support_options: [],
      recommendations: [],
    };
    const supabase = makeSupabase(row);
    const result = await getOrganizationBySlug(supabase, "rizoma-cooperative");

    expect(result?.name).toBe("Rizoma Cooperative");
    expect(result?.location.latitude).toBeTypeOf("number");
    expect(result?.activityLabel).toBe("Open now");
  });

  it("returns null for an unknown slug", async () => {
    const supabase = makeSupabase(null);
    const result = await getOrganizationBySlug(supabase, "missing");

    expect(result).toBeNull();
  });
});
