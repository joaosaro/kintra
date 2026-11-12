import assert from "node:assert/strict";
import { test } from "node:test";

import {
  categoryFormFromFormData,
  parseCategoryReplacement,
  suggestCategoryKey,
  validateCategoryForm,
} from "../../app/lib/categories/validation";

const existingKeys = new Set(["food", "other"]);

function form(values: Record<string, string>) {
  const formData = new FormData();

  for (const [name, value] of Object.entries(values)) {
    formData.set(name, value);
  }

  return categoryFormFromFormData(formData);
}

test("suggests a key from a name", () => {
  assert.equal(suggestCategoryKey("Animals"), "animals");
  assert.equal(suggestCategoryKey("Arte e Cultura"), "arte-e-cultura");
  assert.equal(suggestCategoryKey("  Saúde & Bem-estar! "), "saude-bem-estar");
  assert.equal(suggestCategoryKey("123 Go"), "go");
});

test("accepts a complete new category", () => {
  const result = validateCategoryForm(
    form({ icon: "paw", key: "Animals ", nameEn: " Animals", namePt: "Animais", palette: "tan" }),
    { existingKeys },
  );

  assert.deepEqual(result, {
    input: { icon: "paw", key: "animals", nameEn: "Animals", namePt: "Animais", palette: "tan" },
  });
});

test("rejects taken or malformed keys and unknown presets", () => {
  const result = validateCategoryForm(
    form({ icon: "unicorn", key: "food", nameEn: "", namePt: "x".repeat(61), palette: "" }),
    { existingKeys },
  );

  assert.deepEqual(result, {
    errors: {
      icon: "invalid",
      key: "taken",
      nameEn: "required",
      namePt: "too_long",
      palette: "required",
    },
  });
  assert.deepEqual(
    validateCategoryForm(
      form({ icon: "paw", key: "1-bad", nameEn: "A", namePt: "A", palette: "tan" }),
      {
        existingKeys,
      },
    ),
    { errors: { key: "invalid" } },
  );
});

test("editing keeps the existing key and ignores a posted one", () => {
  const result = validateCategoryForm(
    form({ icon: "sprout", key: "hacked", nameEn: "Food", namePt: "Comida", palette: "green" }),
    { editingKey: "food", existingKeys },
  );

  assert.ok("input" in result);
  assert.equal(result.input.key, "food");
});

test("a replacement must be another existing category", () => {
  const options = { deletingKey: "food", existingKeys };

  assert.equal(parseCategoryReplacement("other", options), "other");
  assert.equal(parseCategoryReplacement("food", options), null);
  assert.equal(parseCategoryReplacement("missing", options), null);
  assert.equal(parseCategoryReplacement(null, options), null);
});
