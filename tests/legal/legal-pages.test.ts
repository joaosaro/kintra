import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { URL } from "node:url";

const legalPagePath = new URL(
  "../../app/features/legal/components/legal-page.tsx",
  import.meta.url,
);
const legalRoutePath = new URL("../../app/routes/legal.$page.tsx", import.meta.url);
const footerLinkGroupsPath = new URL(
  "../../app/components/site-footer/footer-link-groups.ts",
  import.meta.url,
);
const legalPageLabelsPath = new URL(
  "../../app/features/legal/components/legal-page-labels.ts",
  import.meta.url,
);
const moderationDisclosurePath = new URL(
  "../../app/features/review/components/moderation-disclosure-sections.tsx",
  import.meta.url,
);
const accessibilityVerificationPath = new URL(
  "../../docs/legal/accessibility-verification-2026-09-23.md",
  import.meta.url,
);
const outreachRegisterPath = new URL(
  "../../docs/outreach/associations-outreach.csv",
  import.meta.url,
);
const suppressionTemplatePath = new URL(
  "../../docs/outreach/suppression-register.template.csv",
  import.meta.url,
);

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

test("localized layout links the baseline policy pages from every surface", async () => {
  const [footer, labels] = await Promise.all([
    readFile(footerLinkGroupsPath, "utf8"),
    readFile(legalPageLabelsPath, "utf8"),
  ]);

  for (const page of [
    "privacy",
    "terms",
    "legal-notice",
    "data-rights",
    "cookies",
    "reporting",
    "accessibility",
    "outreach",
    "editorial-standards",
  ]) {
    assert.match(footer, new RegExp(`"${page}"`));
    assert.match(labels, new RegExp(`${page}:| "${page}"`));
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

test("sensitive classification fields prompt curators for auditable review evidence", async () => {
  const component = await readFile(moderationDisclosurePath, "utf8");

  for (const phrase of ["source date", "reviewer", "public wording", "next review date"]) {
    assert.match(component, new RegExp(phrase));
  }
});

test("accessibility verification records the key manual launch checks", async () => {
  const verification = await readFile(accessibilityVerificationPath, "utf8");

  for (const phrase of [
    "keyboard-only",
    "screen reader",
    "legal notice",
    "data-rights request",
    "reduced-motion",
    "launch-blocking",
  ]) {
    assert.match(verification, new RegExp(phrase));
  }
});

test("outreach register records recipient classification and suppression shape", async () => {
  const [outreachRegister, suppressionTemplate] = await Promise.all([
    readFile(outreachRegisterPath, "utf8"),
    readFile(suppressionTemplatePath, "utf8"),
  ]);

  const header = outreachRegister.split("\n")[0];

  for (const column of [
    "source_url",
    "source_notes",
    "recipient_type",
    "message_purpose",
    "objection_status",
  ]) {
    assert.match(header, new RegExp(`(^|,)${column}(,|$)`));
  }

  for (const column of ["normalized_destination", "reason", "objection_date", "source"]) {
    assert.match(suppressionTemplate.split("\n")[0], new RegExp(`(^|,)${column}(,|$)`));
  }
});

test("privacy page names the monitoring and analytics providers in both languages", async () => {
  const component = await readFile(legalPagePath, "utf8");
  const [english, portuguese] = component.split("\n  pt: {\n");

  assert.ok(portuguese, "the Portuguese copy should follow the English copy");

  for (const copy of [english, portuguese]) {
    const privacy = copy.slice(copy.indexOf("privacy: {"), copy.indexOf("terms: {"));

    for (const provider of ["Sentry", "PostHog", "Vercel"]) {
      assert.match(privacy, new RegExp(provider));
    }
  }
});
