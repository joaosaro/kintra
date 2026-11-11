import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const root = style({
  fontFamily: vars.font.brand,
  fontWeight: 600,
  letterSpacing: "-0.02em",
  lineHeight: 1,
  whiteSpace: "nowrap",
});

export const toneInk = style({
  color: vars.color.ink,
});

export const toneInverse = style({
  color: vars.color.paper,
});

/** The coral `e` tucked over the `a` — common ground, built into the name. */
export const accent = style({
  color: vars.color.accent,
  marginLeft: "-0.16em",
});
