import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const filterSection = style({
  display: "grid",
  gap: 10,
  scrollMarginTop: 132,
});

globalStyle(`${filterSection} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 13,
  lineHeight: 1.35,
});

export const filterOptionGrid = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});
