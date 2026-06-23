import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const root = style({
  display: "grid",
  gap: vars.space.lg,
});

export const list = style({
  display: "inline-flex",
  alignItems: "center",
  width: "fit-content",
  maxWidth: "100%",
  padding: 4,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.soft,
  overflowX: "auto",
});

export const listSmall = style({ padding: 2 });

export const trigger = style({
  minHeight: 38,
  padding: "0 16px",
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: vars.color.muted,
  cursor: "pointer",
  font: "inherit",
  fontSize: 14,
  fontWeight: 700,
  lineHeight: 1,
  whiteSpace: "nowrap",
  transition: "background 140ms ease, color 140ms ease, box-shadow 140ms ease",
  selectors: {
    "&:hover": {
      color: vars.color.ink,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 2,
    },
    '&[data-state="active"]': {
      background: vars.color.white,
      color: vars.color.ink,
      boxShadow: "0 1px 3px rgba(17, 24, 39, 0.08)",
    },
  },
});

export const triggerSmall = style({
  minHeight: 30,
  padding: "0 10px",
  borderRadius: 5,
  fontSize: 13,
});

export const panel = style({
  selectors: {
    '&[data-state="inactive"]': {
      display: "none",
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 4,
    },
  },
});
