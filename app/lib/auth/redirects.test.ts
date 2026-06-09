import { describe, expect, it } from "vitest";

import { getSafeReturnPath } from "./redirects";

describe("getSafeReturnPath", () => {
  it.each([
    ["/", "/"],
    [
      "/organizations/rizoma-cooperative?tab=events",
      "/organizations/rizoma-cooperative?tab=events",
    ],
  ])("accepts internal return path %s", (value, expected) => {
    expect(getSafeReturnPath(value)).toBe(expected);
  });

  it.each([
    null,
    "",
    "https://evil.example",
    "//evil.example",
    "javascript:alert(1)",
    String.raw`\evil.example`,
    String.raw`/\evil.example`,
  ])("rejects unsafe return path %s", (value) => {
    expect(getSafeReturnPath(value)).toBe("/");
  });
});
