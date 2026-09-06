import { globalStyle, style } from "@vanilla-extract/css";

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

export const removeButton = style({
  display: "inline-flex",
  width: 20,
  height: 20,
  flex: "0 0 20px",
  alignItems: "center",
  justifyContent: "center",
  marginRight: -4,
  padding: 0,
  border: 0,
  borderRadius: vars.radius.round,
  background: "transparent",
  color: vars.color.muted,
  cursor: "pointer",
  selectors: {
    "&:hover": {
      background: vars.color.white,
      color: vars.color.ink,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 1,
      background: vars.color.white,
      color: vars.color.ink,
    },
  },
});

globalStyle(`${removeButton} svg`, {
  width: 12,
  height: 12,
  flex: "0 0 12px",
});
