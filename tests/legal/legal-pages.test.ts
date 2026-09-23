import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { URL } from "node:url";

const legalPagePath = new URL(
  "../../app/features/legal/components/legal-page.tsx",
  import.meta.url,
);
const legalRoutePath = new URL("../../app/routes/legal.$page.tsx", import.meta.url);

test("legal page registry includes accessibility, outreach, and editorial standards", async () => {
  const [component, route] = await Promise.all([
    readFile(legalPagePath, "utf8"),
    readFile(legalRoutePath, "utf8"),
  ]);

  for (const page of ["accessibility", "outreach", "editorial-standards"]) {
    assert.match(component, new RegExp(`id: "${page}"|${page}:| "${page}"`));
    assert.match(route, new RegExp(`"${page}"`));
  }
});

test("public legal copy exposes remaining baseline routes", async () => {
  const component = await readFile(legalPagePath, "utf8");

  for (const phrase of [
    "Accessibility scope and feedback",
    "Community outreach email rules",
    "Sensitive classification standards",
    "Âmbito de acessibilidade e feedback",
    "Regras para emails de contacto comunitário",
    "Critérios para classificações sensíveis",
  ]) {
    assert.match(component, new RegExp(phrase));
  }
});
