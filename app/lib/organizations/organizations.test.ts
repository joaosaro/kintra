import { describe, expect, it } from "vitest";

import {
  getOrganizationBySlug,
  listOrganizations,
} from "./organizations";

describe("organization repository", () => {
  it("returns only organizations matching search and category", async () => {
    const result = await listOrganizations({
      category: "food",
      query: "rizoma",
    });

    expect(result.map((item) => item.slug)).toEqual(["rizoma-cooperative"]);
  });

  it("returns an organization by public slug", async () => {
    const result = await getOrganizationBySlug("rizoma-cooperative");

    expect(result?.name).toBe("Rizoma Cooperative");
    expect(result?.location.latitude).toBeTypeOf("number");
    expect(result?.location.longitude).toBeTypeOf("number");
  });

  it("returns null for an unknown slug", async () => {
    await expect(getOrganizationBySlug("missing")).resolves.toBeNull();
  });
});
