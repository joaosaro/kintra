import { glyph } from "./category-mark.css";

import type { ReactNode } from "react";
import type { CategoryKey } from "~/lib/organizations/types";

export function CategoryGlyph({ category }: { category: CategoryKey }) {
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
  const shapes: Record<CategoryKey, ReactNode> = {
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
    boardgames: (
      <>
        <rect x="5" y="5" width="18" height="18" rx="3" />
        <path d="M11 5v18M17 5v18M5 11h18M5 17h18" />
        <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />
        <circle cx="20" cy="20" r="1" fill="currentColor" stroke="none" />
      </>
    ),
    mobility: (
      <>
        <circle cx="8" cy="19" r="4" />
        <circle cx="21" cy="19" r="4" />
        <path d="M8 19h5l4-8h-5M13 19l-3-8" />
      </>
    ),
    leisure: (
      <>
        <path d="M6 17c3-3 5-3 8 0s5 3 8 0" />
        <path d="M8 10h12" />
        <path d="M10 7v6M18 7v6" />
        <circle cx="14" cy="19.5" r="2.5" />
      </>
    ),
    health: <path d="M14 23s-9-5.7-9-12.2A5 5 0 0 1 14 7a5 5 0 0 1 9 3.8C23 17.3 14 23 14 23Z" />,
    sports: (
      <>
        <circle cx="14" cy="14" r="9" />
        <path d="M8 8c3 2.2 9 2.2 12 0M8 20c3-2.2 9-2.2 12 0" />
        <path d="M14 5c-2.2 3-2.2 15 0 18M14 5c2.2 3 2.2 15 0 18" />
      </>
    ),
    other: (
      <>
        <circle cx="14" cy="14" r="8" />
        <path d="M14 9v5l3 2" />
      </>
    ),
  };

  return <svg {...common}>{shapes[category]}</svg>;
}
