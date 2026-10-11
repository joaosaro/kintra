import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const options = style({
  display: "grid",
  gap: 10,
});

export const option = style({
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  columnGap: 10,
  rowGap: 2,
  alignItems: "start",
  cursor: "pointer",
});

globalStyle(`${option} input`, {
  gridRow: "span 2",
  marginTop: 3,
});

globalStyle(`${option} strong`, {
  fontSize: 15,
  fontWeight: vars.font.label,
});

globalStyle(`${option} span`, {
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.4,
});
