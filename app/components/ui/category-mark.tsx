import { getCategory } from "~/lib/organizations/fixtures";

import { glyph, mark } from "./category-mark.css";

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

function CategoryGlyph({ category }: { category: CategoryKey }) {
  const common = {
    className: glyph,
    viewBox: "0 0 28 28",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const shapes: Record<CategoryKey, React.ReactNode> = {
    food: (
      <>
        <path d="M14 23V9" />
        <path d="M14 14c-5.5-.4-8-3-8.2-8.2 5.2.2 7.8 2.7 8.2 8.2Z" />
        <path d="M14 17.5c5-.4 7.4-2.8 7.6-7.6-4.8.2-7.2 2.6-7.6 7.6Z" />
      </>
    ),
    culture: (
      <>
        <path d="M14 3v5M14 20v5M3 14h5M20 14h5" />
        <circle cx="14" cy="14" r="3" />
      </>
    ),
    environment: (
      <>
        <path d="M5 10c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
        <path d="M5 15c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
        <path d="M5 20c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
      </>
    ),
    housing: (
      <>
        <path d="M5 13 14 5l9 8" />
        <path d="M7.5 12v11h13V12M12 23v-6h4v6" />
      </>
    ),
    education: (
      <>
        <circle cx="9" cy="10" r="3" />
        <circle cx="19" cy="10" r="3" />
        <path d="M4 23v-2a5 5 0 0 1 10 0v2M14 23v-2a5 5 0 0 1 10 0v2" />
      </>
    ),
    mobility: (
      <>
        <circle cx="8" cy="19" r="4" />
        <circle cx="21" cy="19" r="4" />
        <path d="M8 19h5l4-8h-5M13 19l-3-8" />
      </>
    ),
    health: <path d="M14 23s-9-5.7-9-12.2A5 5 0 0 1 14 7a5 5 0 0 1 9 3.8C23 17.3 14 23 14 23Z" />,
    other: (
      <>
        <circle cx="14" cy="14" r="8" />
        <path d="M14 9v5l3 2" />
      </>
    ),
  };
  return <svg {...common}>{shapes[category]}</svg>;
}
