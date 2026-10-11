import assert from "node:assert/strict";
import test from "node:test";

import { getProfileCompletion } from "../../app/lib/organizations/profile-completion";

// Owners and curators see every item, so weights read as percentages.
const owner = { canEditDisclosures: true };
const disclosures = {
  publicPositionStatus: "neutral",
  religiousAffiliationStatus: "non_religious",
};

test("weights add up to 100 and key items carry the most", () => {
  const { items } = getProfileCompletion(owner);

  assert.equal(
    items.reduce((total, item) => total + item.weight, 0),
    100,
  );
  assert.deepEqual(
    items.filter((item) => item.key).map((item) => item.id),
    ["howToJoin", "description", "entranceCriteria"],
  );
});

test("an empty profile is 0% and points at how to join first", () => {
  const completion = getProfileCompletion({});

  assert.equal(completion.percent, 0);
  assert.equal(completion.keyItemsDone, false);
  assert.equal(completion.nextItem?.id, "howToJoin");
});

test("whitespace-only values do not count", () => {
  const completion = getProfileCompletion({ description: "   ", entranceCriteria: "\n" });

  assert.equal(completion.percent, 0);
});

test("how to join weighs the most, and the three key items make up 60%", () => {
  assert.equal(getProfileCompletion({ ...owner, howToJoin: "Write to us." }).percent, 25);
  assert.equal(
    getProfileCompletion({ ...owner, entranceCriteria: "Come on Tuesdays." }).percent,
    15,
  );

  const completion = getProfileCompletion({
    ...owner,
    description: "We cook together.",
    entranceCriteria: "Come on Tuesdays.",
    howToJoin: "Write to us.",
  });

  assert.equal(completion.percent, 60);
  assert.equal(completion.keyItemsDone, true);
  assert.equal(completion.nextItem?.id, "logo");
});

test("email or website satisfies contact, and a full profile is 100%", () => {
  assert.equal(getProfileCompletion({ ...owner, websiteUrl: "https://example.org" }).percent, 10);

  const completion = getProfileCompletion({
    ...owner,
    ...disclosures,
    city: "Lisboa",
    contactEmail: "hi@example.org",
    description: "About us",
    entranceCriteria: "Write to us",
    hasLogo: true,
    howToJoin: "Come along",
    photoCount: 2,
  });

  assert.equal(completion.percent, 100);
  assert.equal(completion.nextItem, null);
});

test("photos count once there are two, and category is not scored", () => {
  assert.equal(getProfileCompletion({ ...owner, photoCount: 1 }).percent, 0);
  assert.equal(getProfileCompletion({ ...owner, photoCount: 2 }).percent, 5);
  assert.equal(
    getProfileCompletion({}).items.some((item) => (item.id as string) === "category"),
    false,
  );
});

test("disclosures count 5% each for owners and are left out for everyone else", () => {
  assert.equal(getProfileCompletion({ ...owner, publicPositionStatus: "neutral" }).percent, 5);
  assert.equal(
    getProfileCompletion({}).items.some((item) => item.id === "publicPosition"),
    false,
  );
  assert.equal(getProfileCompletion({ howToJoin: "Write to us." }).percent, 28);
});

test("the logo item is left out, and percent is rescaled, when a logo cannot be added", () => {
  const completion = getProfileCompletion({
    canAddLogo: false,
    city: "Lisboa",
    contactEmail: "hi@example.org",
    description: "About us",
    entranceCriteria: "Write to us",
    howToJoin: "Come along",
    photoCount: 2,
  });

  assert.equal(
    completion.items.some((item) => item.id === "logo"),
    false,
  );
  assert.equal(completion.percent, 100);
});
