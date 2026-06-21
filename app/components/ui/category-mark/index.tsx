import { getCategory } from "~/lib/organizations/fixtures";

import { CategoryGlyph } from "./category-glyph";
import { mark } from "./category-mark.css";

import type { CSSProperties } from "react";
import type { CategoryKey } from "~/lib/organizations/types";

export function CategoryMark({ category, label }: { category: CategoryKey; label?: string }) {
  const color = getCategory(category);

  return (
    <span
      className={mark}
      role={label ? "img" : undefined}
      aria-label={label}
      style={{ "--category-bg": color.tone, "--category-fg": color.text } as CSSProperties}
    >
      <CategoryGlyph category={category} />
    </span>
  );
}
