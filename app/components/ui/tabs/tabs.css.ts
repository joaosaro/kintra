import { globalStyle, style } from "@vanilla-extract/css";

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

export const listRow = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  minWidth: 0,
});

// Lets the list shrink and scroll so the item beside it stays in view.
globalStyle(`${listRow} > ${list}`, {
  minWidth: 0,
});

export const listSmall = style({
  padding: 2,
});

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
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
    '&[data-state="active"]': {
      background: vars.color.white,
      color: vars.color.ink,
      boxShadow: "0 1px 3px rgba(24, 24, 24, 0.08)",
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
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 4,
    },
  },
});

// Underline variant — content-section tabs (e.g. inside a popover): a quiet
// row on a hairline, the active tab marked by an ink rule instead of a pill.
export const rootUnderline = style({
  gap: 0,
});

export const listUnderline = style({
  display: "flex",
  width: "100%",
  gap: vars.space.md,
  padding: 0,
  border: 0,
  borderBottom: `1px solid ${vars.color.line}`,
  borderRadius: 0,
  background: "transparent",
  scrollbarWidth: "none",
});

export const triggerUnderline = style({
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minHeight: 44,
  padding: "0 2px",
  borderRadius: 0,
  selectors: {
    [`&.${triggerSmall}`]: {
      minHeight: 36,
      padding: "0 2px",
    },
    "&::after": {
      content: '""',
      position: "absolute",
      right: 0,
      bottom: -1,
      left: 0,
      height: 2,
      borderRadius: 2,
      background: "transparent",
      transition: "background 140ms ease",
    },
    '&[data-state="active"]': {
      background: "transparent",
      boxShadow: "none",
    },
    '&[data-state="active"]::after': {
      background: vars.color.ink,
    },
    "&:focus-visible": {
      outlineOffset: -2,
    },
  },
});

export const indicator = style({
  width: 6,
  height: 6,
  flex: "0 0 auto",
  borderRadius: vars.radius.round,
  background: vars.color.accent,
});
