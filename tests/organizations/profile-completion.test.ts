import assert from "node:assert/strict";
import test from "node:test";

import { getProfileCompletion } from "../../app/lib/organizations/profile-completion";

test("weights add up to 100 and key items carry the most", () => {
  const { items } = getProfileCompletion({});

  assert.equal(
    items.reduce((total, item) => total + item.weight, 0),
    100,
  );
  assert.deepEqual(
    items.filter((item) => item.key).map((item) => item.id),
    ["description", "entranceCriteria"],
  );
});

test("an empty profile is 0% and points at the description first", () => {
  const completion = getProfileCompletion({});

  assert.equal(completion.percent, 0);
  assert.equal(completion.keyItemsDone, false);
  assert.equal(completion.nextItem?.id, "description");
});

test("whitespace-only values do not count", () => {
  const completion = getProfileCompletion({ description: "   ", entranceCriteria: "\n" });

  assert.equal(completion.percent, 0);
});

test("description and how to join make up 60% and satisfy the key items", () => {
  const completion = getProfileCompletion({
    description: "We cook together.",
    entranceCriteria: "Come on Tuesdays.",
  });

  assert.equal(completion.percent, 60);
  assert.equal(completion.keyItemsDone, true);
  assert.equal(completion.nextItem?.id, "logo");
});

test("email or website satisfies contact, and a full profile is 100%", () => {
  assert.equal(getProfileCompletion({ websiteUrl: "https://example.org" }).percent, 10);

  const completion = getProfileCompletion({
    city: "Lisboa",
    contactEmail: "hi@example.org",
    description: "About us",
    entranceCriteria: "Write to us",
    hasLogo: true,
    photoCount: 2,
  });

  assert.equal(completion.percent, 100);
  assert.equal(completion.nextItem, null);
});

test("photos count once there are two, and category is not scored", () => {
  assert.equal(getProfileCompletion({ photoCount: 1 }).percent, 0);
  assert.equal(getProfileCompletion({ photoCount: 2 }).percent, 10);
  assert.equal(
    getProfileCompletion({}).items.some((item) => (item.id as string) === "category"),
    false,
  );
});

test("the logo item is left out, and percent is rescaled, when a logo cannot be added", () => {
  const completion = getProfileCompletion({
    canAddLogo: false,
    city: "Lisboa",
    contactEmail: "hi@example.org",
    description: "About us",
    entranceCriteria: "Write to us",
    photoCount: 2,
  });

  assert.equal(
    completion.items.some((item) => item.id === "logo"),
    false,
  );
  assert.equal(completion.percent, 100);
});
