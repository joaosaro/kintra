import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const headerActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
});

export const intro = style({
  maxWidth: 640,
  margin: "24px 0 0",
  color: vars.color.muted,
  fontSize: 16,
  lineHeight: 1.55,
});

export const notice = style({
  marginTop: 24,
});

export const list = style({
  display: "grid",
  margin: "24px 0 0",
  padding: 0,
  listStyle: "none",
});

export const row = style({
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr) auto",
  alignItems: "center",
  gap: 16,
  padding: "16px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "auto minmax(0, 1fr)",
    },
  },
});

export const rowCopy = style({
  display: "grid",
  gap: 4,
  minWidth: 0,
});

export const rowTitle = style({
  margin: 0,
  fontSize: 18,
  fontWeight: vars.font.label,
});

export const rowMeta = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
});

export const rowActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: 8,
  "@media": {
    "screen and (max-width: 620px)": {
      gridColumn: "1 / -1",
      justifyContent: "flex-start",
    },
  },
});

export const reorderForm = style({
  display: "flex",
  gap: 4,
});

export const form = style({
  display: "grid",
  gap: 24,
  maxWidth: 640,
  paddingTop: 36,
});

export const nameFields = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
});

export const pickerGroup = style({
  display: "grid",
  gap: 10,
  margin: 0,
  padding: 0,
  border: 0,
  minWidth: 0,
});

export const pickerLegend = style({
  padding: 0,
  marginBottom: 10,
  fontSize: 14,
  fontWeight: vars.font.label,
});

export const pickerGrid = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const pickerOption = style({
  position: "relative",
  display: "inline-grid",
  placeItems: "center",
  padding: 4,
  border: `2px solid transparent`,
  borderRadius: vars.radius.control,
  cursor: "pointer",
  selectors: {
    "&:has(input:checked)": {
      borderColor: vars.color.ink,
    },
    "&:has(input:focus-visible)": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
  },
});

globalStyle(`${pickerOption} input`, {
  position: "absolute",
  opacity: 0,
  pointerEvents: "none",
});

export const swatch = style({
  display: "grid",
  placeItems: "center",
  width: 36,
  height: 36,
  borderRadius: vars.radius.round,
  fontSize: 13,
  fontWeight: vars.font.strong,
});

export const pickerError = style({
  margin: 0,
  color: vars.color.danger,
  fontSize: 14,
});

export const preview = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "14px 16px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
});

export const previewLabel = style({
  fontSize: 15,
  fontWeight: vars.font.label,
});

export const explanation = style({
  display: "grid",
  gap: 8,
  margin: 0,
  padding: "18px 20px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.warningSoft,
  fontSize: 15,
  lineHeight: 1.55,
});

globalStyle(`${explanation} p`, {
  margin: 0,
});

export const confirm = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 10,
  fontSize: 15,
  lineHeight: 1.5,
});

globalStyle(`${confirm} input`, {
  marginTop: 4,
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
});
