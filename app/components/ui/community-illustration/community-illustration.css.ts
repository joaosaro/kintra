import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

// The scene is tinted per category through --ci-tone / --ci-text, set inline
// by the component; everything else comes from the brand palette.
export const root = style({
  position: "absolute",
  inset: 0,
  display: "block",
  width: "100%",
  height: "100%",
});

export const sky = style({
  fill: `color-mix(in srgb, var(--ci-tone) 42%, ${vars.color.paper})`,
});

export const groundCircle = style({
  fill: "var(--ci-tone)",
});

export const accentCircle = style({
  fill: `color-mix(in srgb, ${vars.color.accent} 26%, ${vars.color.paper})`,
});

export const commonGround = style({
  fill: `color-mix(in srgb, var(--ci-text) 38%, var(--ci-tone))`,
});

export const rooftops = style({
  fill: `color-mix(in srgb, ${vars.color.paper} 82%, var(--ci-tone))`,
});

export const windows = style({
  fill: `color-mix(in srgb, var(--ci-tone) 55%, ${vars.color.paper})`,
});

export const ground = style({
  fill: `color-mix(in srgb, var(--ci-tone) 62%, ${vars.color.paper})`,
});

export const string = style({
  fill: "none",
  stroke: `color-mix(in srgb, ${vars.color.ink} 45%, transparent)`,
  strokeWidth: 1.5,
});

export const ink = style({
  fill: vars.color.ink,
});

export const text = style({
  fill: "var(--ci-text)",
});

export const accent = style({
  fill: vars.color.accent,
});

export const overlap = style({
  fill: vars.color.overlap,
});

export const deep = style({
  fill: `color-mix(in srgb, var(--ci-text) 55%, var(--ci-tone))`,
});
