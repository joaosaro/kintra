import { keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

/** Time each word stays on screen, including its enter and exit. */
export const wordStepMs = 2200;

/** Share of a step spent entering or leaving. */
const swapShare = 0.14;

const percent = (share: number) => `${Number((share * 100).toFixed(3))}%`;

const cycle = keyframes({
  "0%": { opacity: 0, transform: "translateY(0.35em)" },
  [percent(swapShare)]: { opacity: 1, transform: "none" },
  [percent(1 - swapShare)]: { opacity: 1, transform: "none" },
  "100%": { opacity: 0, transform: "translateY(-0.35em)" },
});

const settle = keyframes({
  "0%": { opacity: 0, transform: "translateY(0.35em)" },
  "100%": { opacity: 1, transform: "none" },
});

// Every word shares one grid cell, so the slot keeps the widest word's width
// and "near you" never moves; words sit flush against it and shorter ones
// leave room on the left.
export const wordSlot = style({
  display: "inline-grid",
  justifyItems: "end",
  verticalAlign: "bottom",
});

const word = style({
  gridArea: "1 / 1",
  whiteSpace: "nowrap",
});

// Earlier words render through ::before so the heading's text content stays
// exactly the final phrase for crawlers and assistive tech.
export const passingWord = style([
  word,
  {
    opacity: 0,
    animation: `${cycle} ${wordStepMs}ms ease both`,
    selectors: {
      "&::before": { content: "attr(data-word)" },
    },
    "@media": {
      "(prefers-reduced-motion: reduce)": { display: "none" },
    },
  },
]);

export const finalWord = style([
  word,
  {
    animation: `${settle} 300ms ease both`,
    "@media": {
      "(prefers-reduced-motion: reduce)": { animation: "none" },
    },
  },
]);

// One colour per headline word, in order, ending on the brand coral for
// "Communities".
export const wordTones = [
  vars.color.accent,
  vars.color.info,
  vars.color.positive,
  vars.color.warning,
  vars.color.accent,
].map((color) => style({ color }));

// Keeps "near you" together so narrow screens break after the rotating word.
export const suffix = style({
  whiteSpace: "nowrap",
});
