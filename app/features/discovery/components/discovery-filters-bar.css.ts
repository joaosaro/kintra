import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const search = style({
  position: "relative",
  padding: "0 28px 12px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 10px",
    },
  },
});

globalStyle(`${search} > svg`, {
  position: "absolute",
  top: 14,
  left: 43,
  zIndex: 1,
  width: 18,
  height: 18,
  color: vars.color.muted,
});

globalStyle(`${search} input`, {
  width: "100%",
  minHeight: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  padding: "0 14px 0 42px",
  boxSizing: "border-box",
});

export const modeSwitch = style({
  display: "inline-flex",
  flexShrink: 0,
  gap: 2,
  height: vars.control.sm,
  padding: 3,
  boxSizing: "border-box",
  borderRadius: vars.radius.round,
  background: vars.color.soft,
});

export const modeOption = style({
  border: "none",
  borderRadius: vars.radius.round,
  background: "transparent",
  color: vars.color.muted,
  fontSize: 13,
  fontWeight: 500,
  padding: "0 12px",
  whiteSpace: "nowrap",
  cursor: "pointer",
  transition: "background 120ms ease, color 120ms ease, box-shadow 120ms ease",
  selectors: {
    "&:hover": { color: vars.color.ink },
    '&[aria-pressed="true"]': {
      background: vars.color.white,
      color: vars.color.ink,
      fontWeight: vars.font.label,
      boxShadow: `0 1px 2px rgba(24, 24, 24, 0.08), 0 0 0 1px ${vars.color.line}`,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 1,
    },
  },
});

export const divider = style({
  flexShrink: 0,
  width: 1,
  height: 20,
  background: vars.color.line,
  margin: "0 2px",
});

export const filters = style({
  display: "flex",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  padding: "0 28px 14px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 12px",
    },
  },
});
