import assert from "node:assert/strict";
import test from "node:test";

import { localeCookie, normalizeLocale, resolveRequestLocale } from "../../app/lib/i18n";

test("normalizes supported locales and rejects everything else", () => {
  assert.equal(normalizeLocale("PT-pt"), "pt");
  assert.equal(normalizeLocale("en_GB"), "en");
  assert.equal(normalizeLocale("fr"), null);

  for (const value of [null, undefined, "", 42, {}, ["pt"]]) {
    assert.equal(normalizeLocale(value), null);
  }
});

test("a malformed locale cookie falls back instead of throwing", async () => {
  const request = new Request("https://kintrae.pt/", {
    headers: { Cookie: "kintrae_locale=pt", "Accept-Language": "en-US,en;q=0.9" },
  });

  assert.equal(await resolveRequestLocale(request), "en");
});

test("a locale cookie set by the app is honored", async () => {
  const cookie = (await localeCookie.serialize("en")).split(";")[0];
  const request = new Request("https://kintrae.pt/", { headers: { Cookie: cookie } });

  assert.equal(await resolveRequestLocale(request), "en");
});
