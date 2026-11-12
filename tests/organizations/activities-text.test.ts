import assert from "node:assert/strict";
import test from "node:test";

import {
  activitiesFromText,
  activitiesTextFromActivities,
} from "../../app/lib/organizations/activities-text";
import { submissionFormFromFormData } from "../../app/lib/submissions/validation";

const categoryKeys = new Set(["food", "culture", "other"]);

test("activities text round-trips through the stored activities entry", () => {
  const text = "Saturdays 10:00 – Cleanup\nWednesdays 18:30 – Dinner";

  assert.equal(activitiesTextFromActivities(activitiesFromText(text)), text);
});

test("empty activities text clears the stored activities", () => {
  assert.deepEqual(activitiesFromText(null), []);
  assert.equal(activitiesTextFromActivities([]), null);
});

test("structured activities are not shown as editable text", () => {
  assert.equal(
    activitiesTextFromActivities([
      { id: "a", description: "One" },
      { id: "b", description: "Two" },
    ]),
    null,
  );
});

test("forms without an activities field leave activities unchanged", () => {
  const withoutField = submissionFormFromFormData(new FormData(), categoryKeys);
  const withField = new FormData();
  withField.set("activities", "  ");

  assert.equal("activities" in withoutField, false);
  assert.equal(submissionFormFromFormData(withField, categoryKeys).activities, null);
});
