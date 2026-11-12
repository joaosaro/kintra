import { glyph } from "./category-mark.css";

import type { ReactNode } from "react";
import type { CategoryIcon } from "~/lib/categories/presets";

export function CategoryGlyph({ icon }: { icon: CategoryIcon }) {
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
  const shapes: Record<CategoryIcon, ReactNode> = {
    sprout: (
      <>
        <path d="M14 23V9" />
        <path d="M14 14c-5.5-.4-8-3-8.2-8.2 5.2.2 7.8 2.7 8.2 8.2Z" />
        <path d="M14 17.5c5-.4 7.4-2.8 7.6-7.6-4.8.2-7.2 2.6-7.6 7.6Z" />
      </>
    ),
    sun: (
      <>
        <path d="M14 3v5M14 20v5M3 14h5M20 14h5" />
        <circle cx="14" cy="14" r="3" />
      </>
    ),
    waves: (
      <>
        <path d="M5 10c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
        <path d="M5 15c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
        <path d="M5 20c2.3-2 4.7-2 7 0s4.7 2 7 0 3.8-1.9 5-.8" />
      </>
    ),
    house: (
      <>
        <path d="M5 13 14 5l9 8" />
        <path d="M7.5 12v11h13V12M12 23v-6h4v6" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="10" r="3" />
        <circle cx="19" cy="10" r="3" />
        <path d="M4 23v-2a5 5 0 0 1 10 0v2M14 23v-2a5 5 0 0 1 10 0v2" />
      </>
    ),
    bicycle: (
      <>
        <circle cx="8" cy="19" r="4" />
        <circle cx="21" cy="19" r="4" />
        <path d="M8 19h5l4-8h-5M13 19l-3-8" />
      </>
    ),
    swing: (
      <>
        <path d="M6 17c3-3 5-3 8 0s5 3 8 0" />
        <path d="M8 10h12" />
        <path d="M10 7v6M18 7v6" />
        <circle cx="14" cy="19.5" r="2.5" />
      </>
    ),
    heart: <path d="M14 23s-9-5.7-9-12.2A5 5 0 0 1 14 7a5 5 0 0 1 9 3.8C23 17.3 14 23 14 23Z" />,
    ball: (
      <>
        <circle cx="14" cy="14" r="9" />
        <path d="M8 8c3 2.2 9 2.2 12 0M8 20c3-2.2 9-2.2 12 0" />
        <path d="M14 5c-2.2 3-2.2 15 0 18M14 5c2.2 3 2.2 15 0 18" />
      </>
    ),
    paw: (
      <>
        <path d="M14 15c-3.3 0-6 3.4-6 6 0 1.7 1.6 2.3 3 1.8 1.2-.4 2-.8 3-.8s1.8.4 3 .8c1.4.5 3-.1 3-1.8 0-2.6-2.7-6-6-6Z" />
        <ellipse cx="11" cy="8" rx="1.8" ry="2.5" />
        <ellipse cx="17" cy="8" rx="1.8" ry="2.5" />
        <ellipse cx="6.5" cy="12.5" rx="1.7" ry="2.2" />
        <ellipse cx="21.5" cy="12.5" rx="1.7" ry="2.2" />
      </>
    ),
    book: (
      <>
        <path d="M14 8c-2.5-1.6-5.5-2-9-1.6v14c3.5-.4 6.5 0 9 1.6 2.5-1.6 5.5-2 9-1.6v-14c-3.5-.4-6.5 0-9 1.6Z" />
        <path d="M14 8v14" />
      </>
    ),
    music: (
      <>
        <path d="M11 20V7l11-2v13" />
        <circle cx="8" cy="20" r="3" />
        <circle cx="19" cy="18" r="3" />
      </>
    ),
    clock: (
      <>
        <circle cx="14" cy="14" r="8" />
        <path d="M14 9v5l3 2" />
      </>
    ),
  };

  return <svg {...common}>{shapes[icon]}</svg>;
}
