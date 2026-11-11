import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 900px)",
  margin: "0 auto",
  padding: "clamp(48px, 7vw, 92px) 0 96px",
});

export const intro = style({
  display: "grid",
  gap: 16,
  marginBottom: 44,
  maxWidth: 760,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(42px, 7vw, 72px)",
  fontWeight: 520,
  letterSpacing: "-.05em",
  lineHeight: 0.98,
});

export const lead = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.65,
});

export const stack = style({
  display: "grid",
  gap: 20,
});

export const card = style({
  display: "grid",
  gap: 14,
  padding: "24px clamp(20px, 4vw, 34px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 24,
  background: vars.color.white,
});

globalStyle(`${card} h2, ${card} h3`, {
  margin: 0,
  color: vars.color.ink,
});
globalStyle(`${card} p, ${card} li`, {
  color: vars.color.ink,
  lineHeight: 1.65,
});
globalStyle(`${card} p`, {
  margin: 0,
});
globalStyle(`${card} ul`, {
  margin: 0,
  paddingLeft: 22,
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  alignItems: "center",
});

export const form = style({
  display: "grid",
  gap: 22,
});

export const fields = style({
  display: "grid",
  gap: 18,
});

export const checkbox = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 10,
  lineHeight: 1.55,
});

export const hiddenField = style({
  position: "absolute",
  left: "-10000px",
});

export const error = style({
  margin: 0,
  color: vars.color.danger,
  fontSize: 14,
});

export const success = style({
  padding: 20,
  borderRadius: 18,
  background: `color-mix(in srgb, ${vars.color.accent} 10%, transparent)`,
  color: vars.color.ink,
  lineHeight: 1.6,
});

export const metadata = style({
  color: vars.color.muted,
  fontSize: 14,
});

export const decisionGrid = style({
  display: "grid",
  gap: 14,
});
