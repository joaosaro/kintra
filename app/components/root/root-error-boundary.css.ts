import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  display: "grid",
  gridTemplateRows: "auto 1fr",
  background: `radial-gradient(circle at top left, ${vars.color.accentSoft}, transparent 34%), linear-gradient(180deg, ${vars.color.soft} 0%, ${vars.color.paper} 100%)`,
  color: vars.color.ink,
});

export const header = style({
  width: "min(100% - 32px, 1120px)",
  margin: "0 auto",
  padding: `${vars.space.lg} 0`,
});

export const homeLink = style({
  display: "inline-flex",
  borderRadius: vars.radius.control,
  color: "inherit",
  textDecoration: "none",
  selectors: {
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 4,
    },
  },
});

export const main = style({
  width: "min(100% - 32px, 640px)",
  margin: "0 auto",
  padding: "clamp(40px, 10vh, 120px) 0 80px",
  display: "grid",
  alignContent: "start",
  gap: vars.space.md,
});

export const code = style({
  margin: 0,
  fontFamily: vars.font.brand,
  fontSize: "clamp(72px, 18vw, 144px)",
  fontWeight: 500,
  letterSpacing: "-.06em",
  lineHeight: 0.85,
  color: vars.color.accent,
});

export const title = style({
  margin: 0,
  fontSize: "clamp(32px, 6vw, 52px)",
  fontWeight: 500,
  letterSpacing: "-.04em",
  lineHeight: 1,
});

export const description = style({
  margin: 0,
  maxWidth: "46ch",
  color: vars.color.muted,
  fontSize: 17,
  lineHeight: 1.55,
});

export const actions = style({
  marginTop: vars.space.md,
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
});

export const details = style({
  marginTop: vars.space.lg,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  padding: vars.space.md,
  fontSize: 13,
});

export const stack = style({
  margin: `${vars.space.sm} 0 0`,
  overflowX: "auto",
  whiteSpace: "pre",
  fontSize: 12,
  lineHeight: 1.5,
});
