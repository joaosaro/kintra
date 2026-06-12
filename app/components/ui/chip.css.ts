import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const chip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minHeight: 30,
  padding: "4px 10px 4px 12px",
  border: `1px solid ${vars.color.positive}`,
  borderRadius: vars.radius.round,
  background: vars.color.positiveSoft,
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 600,
});
export const remove = style({
  display: "inline-grid",
  width: 18,
  height: 18,
  padding: 0,
  placeItems: "center",
  border: 0,
  borderRadius: "50%",
  background: "transparent",
  color: vars.color.muted,
  lineHeight: 1,
  selectors: {
    "&:hover": { background: vars.color.white, color: vars.color.ink },
  },
});
