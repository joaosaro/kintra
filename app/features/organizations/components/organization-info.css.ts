import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const infoRow = style({
  display: "grid",
  gridTemplateColumns: "24px minmax(0,1fr)",
  gap: 12,
});

globalStyle(`${infoRow} svg`, {
  width: 19,
  color: vars.color.muted,
});

globalStyle(`${infoRow} p`, {
  margin: "3px 0 0",
  color: vars.color.muted,
  lineHeight: 1.5,
  whiteSpace: "pre-line",
  overflowWrap: "anywhere",
});
