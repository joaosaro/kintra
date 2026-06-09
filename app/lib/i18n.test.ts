import { describe, expect, it } from "vitest";

import {
  localeCookie,
  localizePath,
  normalizeLocale,
  resolveRequestLocale,
  translate,
  unlocalizePath,
} from "./i18n";

describe("i18n", () => {
  it("normalizes supported language and regional locale values", () => {
    expect(normalizeLocale("pt-PT")).toBe("pt");
    expect(normalizeLocale("EN_us")).toBe("en");
    expect(normalizeLocale("fr")).toBeNull();
  });

  it("adds, replaces, and removes locale path prefixes", () => {
    expect(localizePath("pt", "/organizations/rizoma")).toBe(
      "/pt/organizations/rizoma",
    );
    expect(localizePath("en", "/pt/profile")).toBe("/en/profile");
    expect(unlocalizePath("/pt/submissions/new")).toBe("/submissions/new");
  });

  it("prioritizes URL and cookie locales over browser preferences", async () => {
    const cookie = await localeCookie.serialize("en");
    const localizedRequest = new Request("https://kintra.example/pt", {
      headers: { "Accept-Language": "en-US", Cookie: cookie },
    });
    const cookieRequest = new Request("https://kintra.example/", {
      headers: { "Accept-Language": "pt-PT", Cookie: cookie },
    });

    await expect(resolveRequestLocale(localizedRequest)).resolves.toBe("pt");
    await expect(resolveRequestLocale(cookieRequest)).resolves.toBe("en");
  });

  it("translates bundled copy with interpolation", () => {
    expect(translate("pt", "Select {{name}}", { name: "Rizoma" })).toBe(
      "Selecionar Rizoma",
    );
  });
});
