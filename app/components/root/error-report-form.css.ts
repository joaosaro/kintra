import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const container = style({
  marginTop: vars.space.lg,
});

export const heading = style({
  margin: 0,
  fontSize: 20,
  fontWeight: 500,
  letterSpacing: "-.02em",
});

export const form = style({
  position: "relative",
  marginTop: vars.space.sm,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  padding: vars.space.md,
  display: "grid",
  gap: vars.space.md,
});

export const intro = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const honeypot = style({
  position: "absolute",
  left: "-100vw",
  width: 1,
  height: 1,
  overflow: "hidden",
});
