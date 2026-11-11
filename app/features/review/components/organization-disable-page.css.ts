import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const form = style({
  display: "grid",
  gap: 24,
  maxWidth: 640,
  paddingTop: 36,
});

export const explanation = style({
  display: "grid",
  gap: 8,
  margin: 0,
  padding: "18px 20px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.warningSoft,
  fontSize: 15,
  lineHeight: 1.55,
});

globalStyle(`${explanation} p`, {
  margin: 0,
});

export const confirm = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 10,
  fontSize: 15,
  lineHeight: 1.5,
});

globalStyle(`${confirm} input`, {
  marginTop: 4,
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
});
