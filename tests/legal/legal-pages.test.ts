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
const browserStorageRegisterPath = new URL(
  "../../docs/legal/browser-storage-register.md",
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
    "Community contact policy",
    "Sensitive classification standards",
    "Âmbito de acessibilidade e feedback",
    "Política de contacto comunitário",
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

test("the storage notice names every Kintrae local-storage key from the register in both languages", async () => {
  const [component, register] = await Promise.all([
    readFile(legalPagePath, "utf8"),
    readFile(browserStorageRegisterPath, "utf8"),
  ]);
  const localStorageKeys = register
    .split("\n")
    .filter((line) => line.startsWith("|") && line.includes("local storage"))
    .map((line) => /`([^`]+)`/.exec(line)?.[1])
    .filter((key): key is string => Boolean(key));

  assert.ok(localStorageKeys.includes("kintrae:join-prompt:v1"));

  for (const key of localStorageKeys) {
    // Once in the English notice and once in the Portuguese one.
    assert.equal(component.split(key).length - 1, 2, `${key} is missing from a storage notice`);
  }
});

test("the privacy notice tells signed-out visitors they see a count, not a blurred preview", async () => {
  const component = await readFile(legalPagePath, "utf8");

  assert.doesNotMatch(component, /blurred preview|pré-visualização desfocada/);
  assert.match(component, /Signed-out visitors see only how many people are connected/);
  assert.match(component, /vê apenas quantas pessoas estão ligadas/);
});

test("optional invitations are never bundled into the terms or presented as settled law", async () => {
  const component = await readFile(legalPagePath, "utf8");

  for (const phrase of [
    "Accepting these terms is not consent to optional invitations",
    "Aceitar estes termos não significa consentir em receber convites opcionais",
    "have not yet been confirmed by a Portuguese lawyer",
    "ainda não foram confirmadas por um jurista português",
  ]) {
    assert.match(component, new RegExp(phrase));
  }
});

test("the legal pages say reminders are on by default and invitations are off", async () => {
  const component = await readFile(legalPagePath, "utf8");

  for (const phrase of [
    "Profile reminders are on by default",
    "Os lembretes sobre o perfil estão ativos por defeito",
    "Invitations are off by default",
    "Os convites estão desligados por defeito",
    "/profile/settings",
  ]) {
    assert.match(component, new RegExp(phrase));
  }
});

test("the email choices are described as covering only reminders and invitations", async () => {
  const [component, section, rules] = await Promise.all([
    readFile(legalPagePath, "utf8"),
    readFile(
      new URL(
        "../../app/features/profile/components/contact-preferences-section.tsx",
        import.meta.url,
      ),
      "utf8",
    ),
    readFile(new URL("../../docs/legal/outreach-email-rules.md", import.meta.url), "utf8"),
  ]);

  assert.doesNotMatch(component, /you choose these emails|escolhes? estes emails/);

  for (const phrase of [
    "whether to get profile reminders and invitations",
    "se quer receber lembretes sobre o perfil e convites",
    "se queres receber lembretes sobre o perfil e convites",
    "switch invitations off in your profile settings",
    "desligar os convites nas definições do perfil",
    "desligar os convites nas definições do teu perfil",
    "Refusals sent by email or through the form",
    "As recusas enviadas por email ou pelo formulário",
  ]) {
    assert.match(component, new RegExp(phrase));
  }

  assert.match(section, /inviting members to show their connection/);
  assert.match(section, /You can change this at any time\./);
  assert.match(section, /\/legal\/outreach/);
  assert.match(rules, /Check the suppression register whatever the result/);
});
