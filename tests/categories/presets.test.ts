import assert from "node:assert/strict";
import { test } from "node:test";

import {
  categoryIcons,
  categoryPaletteIds,
  categoryPalettes,
  isCategoryIcon,
  isCategoryPalette,
} from "../../app/lib/categories/presets";

// palette.paper in app/styles/theme.css.ts (vanilla-extract files cannot load in unit tests).
const paper = "#FDFDFC";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16) / 255;

    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);

  return (light + 0.05) / (dark + 0.05);
}

test("every palette's text colour is readable as text on the page background", () => {
  for (const id of categoryPaletteIds) {
    const ratio = contrast(categoryPalettes[id].text, paper);

    assert.ok(ratio >= 4.5, `${id} text on paper is ${ratio.toFixed(2)}:1`);
  }
});

test("preset ids match the database format and are unique", () => {
  const idPattern = /^[a-z][a-z0-9-]{0,39}$/;

  for (const id of [...categoryIcons, ...categoryPaletteIds]) {
    assert.match(id, idPattern);
  }

  assert.equal(new Set(categoryIcons).size, categoryIcons.length);
});

test("preset guards accept only known ids", () => {
  assert.equal(isCategoryIcon("paw"), true);
  assert.equal(isCategoryIcon("unicorn"), false);
  assert.equal(isCategoryPalette("tan"), true);
  assert.equal(isCategoryPalette("toString"), false);
  assert.equal(isCategoryPalette(undefined), false);
});
