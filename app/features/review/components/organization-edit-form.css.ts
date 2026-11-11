import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 820px)",
  margin: "0 auto",
  padding: "clamp(48px, 7vw, 90px) 0 90px",
});

export const header = style({
  paddingBottom: 32,
  borderBottom: `1px solid ${vars.color.line}`,
  marginBottom: 0,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

export const headerMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 10,
  marginBottom: 10,
});

const ownershipBadgeBase = style({
  display: "inline-flex",
  minHeight: 24,
  alignItems: "center",
  padding: "2px 8px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 750,
  letterSpacing: ".02em",
  lineHeight: 1,
  whiteSpace: "nowrap",
});

export const ownerBadge = style([
  ownershipBadgeBase,
  {
    borderColor: `color-mix(in srgb, ${vars.color.accent} 28%, transparent)`,
    background: vars.color.accentSoft,
    color: vars.color.accent,
  },
]);

export const kintraeBadge = style([
  ownershipBadgeBase,
  {
    background: vars.color.white,
    color: vars.color.muted,
  },
]);

globalStyle(`${header} h1`, {
  margin: 0,
  fontSize: "clamp(28px, 5vw, 44px)",
  fontWeight: 520,
  letterSpacing: "-.04em",
  lineHeight: 1.1,
});

export const form = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 0,
});

export const formError = style({
  padding: 14,
  marginTop: 20,
  border: `1px solid ${vars.color.danger}`,
  borderRadius: 6,
  color: vars.color.danger,
  fontSize: 14,
});

export const section = style({
  display: "grid",
  gap: 24,
  padding: "32px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const sectionTitle = style({
  margin: 0,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".10em",
  textTransform: "uppercase",
  color: vars.color.muted,
});

export const fields = style({
  display: "grid",
  gap: 16,
});

export const columns = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "@media": {
    "screen and (max-width: 560px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const identityRow = style({
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) 148px",
  gap: 18,
  alignItems: "start",
  "@media": {
    "screen and (max-width: 560px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const field = style({
  display: "grid",
  gap: 6,
});

globalStyle(`${field} > label, ${field} > span`, {
  fontSize: 13,
  fontWeight: 650,
  color: vars.color.muted,
});

globalStyle(
  `${field} input[type="text"], ${field} input[type="url"], ${field} input[type="email"], ${field} textarea`,
  {
    display: "block",
    width: "100%",
    padding: "9px 12px",
    border: `1px solid ${vars.color.line}`,
    borderRadius: 6,
    font: "inherit",
    fontSize: 15,
    background: vars.color.white,
    boxSizing: "border-box",
  },
);

export const slugRow = style({
  display: "grid",
  gridTemplateColumns: "1fr auto",
  gap: 8,
  alignItems: "end",
});

export const slugPreview = style({
  fontSize: 12,
  color: vars.color.muted,
  fontFamily: "monospace",
  padding: "9px 0",
});

export const hint = style({
  fontSize: 12,
  color: vars.color.muted,
  marginTop: 4,
});

export const error = style({
  fontSize: 13,
  color: vars.color.danger,
});

export const radioGroup = style({
  display: "grid",
  gap: 8,
});

export const fieldLabel = style({
  fontSize: 13,
  fontWeight: 650,
  color: vars.color.muted,
});

export const fieldset = style({
  display: "grid",
  gap: 8,
  margin: 0,
  padding: 0,
  border: 0,
});

export const combobox = style({
  display: "grid",
  gap: 10,
});

export const chips = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const chip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "4px 10px 4px 12px",
  background: vars.color.accentSoft,
  border: `1px solid ${vars.color.accent}`,
  borderRadius: 20,
  fontSize: 14,
  fontWeight: 600,
  color: vars.color.ink,
});

export const chipRemove = style({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 18,
  height: 18,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  fontSize: 16,
  lineHeight: 1,
  color: vars.color.muted,
  padding: 0,
  selectors: {
    "&:hover": {
      color: vars.color.ink,
    },
  },
});

export const comboboxControl = style({
  position: "relative",
});

export const comboboxInput = style({
  display: "block",
  width: "100%",
  padding: "9px 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 6,
  font: "inherit",
  fontSize: 15,
  background: vars.color.white,
  boxSizing: "border-box",
});

export const comboboxDropdown = style({
  position: "absolute",
  top: "calc(100% + 4px)",
  left: 0,
  right: 0,
  zIndex: zIndex.formDropdown,
  margin: 0,
  padding: "6px 0",
  listStyle: "none",
  background: vars.color.white,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 6,
  boxShadow: "0 4px 16px rgba(0,0,0,.10)",
  maxHeight: 240,
  overflowY: "auto",
});

export const comboboxOption = style({
  display: "block",
  width: "100%",
  padding: "10px 16px",
  border: 0,
  background: "transparent",
  textAlign: "left",
  font: "inherit",
  fontSize: 14,
  cursor: "pointer",
  color: vars.color.ink,
  selectors: {
    "&:hover": {
      background: vars.color.soft,
    },
  },
});

export const comboboxOptionCustom = style({
  color: vars.color.muted,
  fontStyle: "italic",
});

export const coordinates = style({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 12,
});

export const pinActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const locationMap = style({
  height: 280,
  borderRadius: 6,
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
});

globalStyle(`${locationMap} .maplibregl-map`, {
  width: "100%",
  height: "100%",
});

export const mapHint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${radioGroup} label`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 15,
  cursor: "pointer",
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 16,
  paddingTop: 32,
});

export const saveBtn = style({
  padding: "10px 22px",
  border: "none",
  borderRadius: 7,
  background: vars.color.accent,
  color: vars.color.white,
  font: "inherit",
  fontWeight: 650,
  fontSize: 15,
  cursor: "pointer",
  selectors: {
    "&:hover": {
      opacity: 0.9,
    },
  },
});

export const errorMessage = style({
  marginBlockStart: 8,
});

export const dangerZone = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
  marginTop: 48,
  padding: "20px 22px",
  border: `1px solid ${vars.color.danger}`,
  borderRadius: vars.radius.control,
  background: vars.color.dangerSoft,
});

globalStyle(`${dangerZone} h2`, {
  margin: 0,
  fontSize: 18,
});
globalStyle(`${dangerZone} p`, {
  margin: "6px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});
