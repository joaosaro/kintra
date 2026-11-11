import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const connectionCount = style({
  display: "inline-flex",
  flex: "0 0 auto",
  alignItems: "center",
  gap: 3,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
});

globalStyle(`${connectionCount} svg`, {
  width: 15,
  height: 15,
});

export const visuallyHidden = style({
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  border: 0,
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
});
