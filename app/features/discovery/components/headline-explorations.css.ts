import { keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

/**
 * Storybook-only styles for the rotating-headline highlight explorations.
 * Nothing in the app imports this file.
 */

const slideUp = keyframes({
  from: { opacity: 0, transform: "translateY(0.4em)" },
  to: { opacity: 1, transform: "none" },
});

// Reveals the word left to right, as if it is being written.
const write = keyframes({
  from: { clipPath: "inset(-20% 100% -20% 0)" },
  to: { clipPath: "inset(-20% -5% -20% 0)" },
});

const letterDrop = keyframes({
  from: { opacity: 0, transform: "translateY(-0.55em) rotate(-8deg)" },
  "70%": { opacity: 1, transform: "translateY(0.06em) rotate(1deg)" },
  to: { opacity: 1, transform: "none" },
});

export const stack = style({
  display: "grid",
  gap: 40,
  justifyItems: "center",
  width: "min(820px, 92vw)",
});

export const exploration = style({
  display: "grid",
  gap: 10,
  justifyItems: "center",
  textAlign: "center",
});

export const label = style({
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: vars.color.muted,
});

export const replay = style({
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  fontSize: 13,
  padding: "4px 12px",
  cursor: "pointer",
});

// Shared slot: hidden copies of every word give it the widest word's width,
// so "near you" stays put. The visible word sits flush right against it and
// shorter words leave room on the left.
export const slot = style({
  position: "relative",
  display: "inline-grid",
  justifyItems: "end",
  verticalAlign: "bottom",
  whiteSpace: "nowrap",
  transition: "color 320ms ease",
});

export const cell = style({
  gridArea: "1 / 1",
});

export const ghost = style([cell, { visibility: "hidden" }]);

export const word = style([
  cell,
  {
    animation: `${slideUp} 320ms ease both`,
  },
]);

// 3. Letters dropping in one after another, in the heading's own ink.

export const letter = style({
  display: "inline-block",
  whiteSpace: "pre",
  animation: `${letterDrop} 460ms cubic-bezier(0.3, 0.7, 0.3, 1) both`,
});

// 5. Coloured pencil — handwritten (Caveat) with a grainy graphite fill: the
// pencil colour is set inline as the background, speckled with paper-white
// noise, then clipped to the letters.
const graphiteGrain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.3' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1.7 -0.6'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

export const pencil = style([
  cell,
  {
    fontFamily: '"Caveat", "Bradley Hand", cursive',
    fontWeight: 700,
    fontSize: "1.3em",
    lineHeight: 0.9,
    letterSpacing: "0.01em",
    padding: "0 0.06em",
    color: "transparent",
    WebkitTextFillColor: "transparent",
    backgroundImage: graphiteGrain,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    transform: "rotate(-2deg)",
    transformOrigin: "right bottom",
    animation: `${write} 900ms cubic-bezier(0.45, 0.1, 0.4, 1) both`,
  },
]);
