import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const empty = style({
  padding: "48px 28px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 10,
  textAlign: "center",
  color: vars.color.muted,
});

globalStyle(`${empty} svg`, {
  width: 28,
  opacity: 0.4,
  marginBottom: 4,
});
globalStyle(`${empty} p`, {
  margin: 0,
  lineHeight: 1.5,
});
