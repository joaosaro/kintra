import { CategoryGlyph } from "./category-glyph";
import { mark } from "./category-mark.css";

import type { CSSProperties } from "react";
import type { CategoryColors, CategoryIcon } from "~/lib/categories/presets";

export type CategoryMarkProps = {
  category: CategoryColors & { icon: CategoryIcon };
  label?: string;
};

export function CategoryMark({ category, label }: CategoryMarkProps) {
  return (
    <span
      className={mark}
      role={label ? "img" : undefined}
      aria-label={label}
      style={{ "--category-bg": category.tone, "--category-fg": category.text } as CSSProperties}
    >
      <CategoryGlyph icon={category.icon} />
    </span>
  );
}
