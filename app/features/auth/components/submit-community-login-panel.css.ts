import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const panel = style({
  display: "grid",
  gap: 6,
  padding: "12px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 14,
  background: vars.color.soft,
  lineHeight: 1.45,
});

export const duration = style({
  justifySelf: "start",
  margin: 0,
  padding: "2px 10px",
  borderRadius: 999,
  background: vars.color.accentSoft,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
});

export const needs = style({
  margin: 0,
  fontSize: 15,
});

export const note = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
});
