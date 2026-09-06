import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const trustLine = style({
  gridColumn: "1 / -1",
  margin: "2px 0 0",
  color: vars.color.positive,
  fontSize: 11,
  fontWeight: 650,
  lineHeight: 1.3,
});

export const meta = style({
  display: "grid",
  gridTemplateColumns: "auto auto",
  alignItems: "baseline",
  justifyContent: "start",
  columnGap: 8,
});

globalStyle(`${meta} span`, {
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.3,
  textAlign: "left",
});
