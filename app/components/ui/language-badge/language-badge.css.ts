import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const badge = style({
  display: "inline-grid",
  width: 22,
  height: 22,
  placeItems: "center",
  flex: "0 0 auto",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 999,
  background: vars.color.white,
  color: vars.color.muted,
  fontSize: "9px !important",
  fontWeight: 800,
  letterSpacing: ".04em",
  lineHeight: 1,
  verticalAlign: "middle",
});
