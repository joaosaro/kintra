import assert from "node:assert/strict";
import { test } from "node:test";

import {
  categoryRecordFromRow,
  categoryRecordsFromMatches,
  createCategoryCatalog,
  orderAfterInsert,
  orderAfterMove,
  positionsForOrder,
} from "../../app/lib/categories/catalog";

import type { CategoryRecord } from "../../app/lib/categories/types";

const records: CategoryRecord[] = [
  {
    icon: "clock",
    key: "other",
    names: { en: "Other", pt: "Outro" },
    palette: "mauve",
    position: 1000,
  },
  {
    icon: "paw",
    key: "animals",
    names: { en: "Animals", pt: "Animais" },
    palette: "tan",
    position: 20,
  },
  {
    icon: "sprout",
    key: "food",
    names: { en: "Food", pt: "Alimentação" },
    palette: "green",
    position: 10,
  },
];

test("lists categories in curator order with names for the locale", () => {
  const catalog = createCategoryCatalog(records, "pt");

  assert.deepEqual(
    catalog.list.map((category) => category.label),
    ["Alimentação", "Animais", "Outro"],
  );
  assert.equal(catalog.get("animals").tone, "#e2c4a0");
});

test("unknown keys fall back to other, free-text tags keep their text", () => {
  const catalog = createCategoryCatalog(records, "en");

  assert.equal(catalog.get("boardgames").key, "other");
  assert.equal(catalog.get(null).key, "other");
  assert.equal(catalog.label("food"), "Food");
  assert.equal(catalog.label("Yoga"), "Yoga");
  assert.equal(catalog.has("Yoga"), false);
});

test("an empty list still resolves a usable fallback", () => {
  const category = createCategoryCatalog([], "pt").get("food");

  assert.equal(category.label, "Outro");
  assert.equal(category.icon, "clock");
});

test("rows with unknown preset ids still render", () => {
  const record = categoryRecordFromRow({
    icon: "retired-icon",
    key: "food",
    name_en: "Food",
    name_pt: "Alimentação",
    palette: "retired-palette",
    position: 10,
  });

  assert.equal(record.icon, "clock");
  assert.equal(record.palette, "mauve");
});

test("reads categories from the root match in meta functions", () => {
  assert.equal(
    categoryRecordsFromMatches([undefined, { id: "root", loaderData: { categories: records } }])
      .length,
    3,
  );
  assert.deepEqual(categoryRecordsFromMatches([{ id: "root", loaderData: {} }]), []);
});

test("new categories go just before other, whatever their key", () => {
  assert.deepEqual(orderAfterInsert(records, "pets"), ["food", "animals", "pets", "other"]);
  assert.deepEqual(
    [...positionsForOrder(orderAfterInsert(records, "pets"))],
    [
      ["food", 10],
      ["animals", 20],
      ["pets", 30],
      ["other", 40],
    ],
  );
});

test("moving swaps neighbours and stops at the ends", () => {
  assert.deepEqual(orderAfterMove(records, "animals", "up"), ["animals", "food", "other"]);
  assert.equal(orderAfterMove(records, "food", "up"), null);
  assert.equal(orderAfterMove(records, "other", "down"), null);
  assert.equal(orderAfterMove(records, "missing", "up"), null);
});
