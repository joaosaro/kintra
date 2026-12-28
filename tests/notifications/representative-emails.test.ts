import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildOutcomeEmail,
  claimApprovedEmail,
  ownerAssignedEmail,
  representativeAddedEmail,
} from "../../app/lib/notifications/review-outcome-emails";

const emails = [claimApprovedEmail(null), ownerAssignedEmail, representativeAddedEmail];

test("every email that makes someone a representative says reminders are on", () => {
  for (const email of emails) {
    for (const [locale, sentence, link] of [
      ["en", "Profile completion reminders are on by default", "Edit profile"],
      ["pt", "Os lembretes para completar o perfil estão ativos por defeito", "Editar perfil"],
    ] as const) {
      const { html, text } = buildOutcomeEmail(email, locale, "https://example.test", "Rizoma");
      const url = `https://example.test/${locale}/profile/settings`;

      assert.ok(text.includes(sentence), text);
      assert.ok(text.includes(`${link}: ${url}`), text);
      assert.ok(html.includes(`<a href="${url}">${link}</a>`), html);
      // A service message must not ask the recipient to opt in to anything.
      assert.doesNotMatch(text, /invitations|convites/i);
    }
  }
});

test("outcome emails keep the curator note and escape it in HTML", () => {
  const { html, text } = buildOutcomeEmail(
    claimApprovedEmail("<b>Welcome</b>"),
    "en",
    "https://example.test",
    "Rizoma",
  );

  assert.ok(text.includes("Curator note: <b>Welcome</b>"));
  assert.ok(html.includes("&lt;b&gt;Welcome&lt;/b&gt;"));
});
