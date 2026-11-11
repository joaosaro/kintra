import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 980px)",
  margin: "0 auto",
  padding: "clamp(48px, 7vw, 92px) 0 96px",
});
export const intro = style({ maxWidth: 760, marginBottom: 40 });
export const eyebrow = style({
  margin: "0 0 14px",
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});
export const title = style({
  margin: 0,
  fontSize: "clamp(42px, 7vw, 76px)",
  fontWeight: 520,
  letterSpacing: "-.055em",
  lineHeight: 0.98,
});
export const description = style({
  maxWidth: 610,
  margin: "24px 0 0",
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.65,
});
export const form = style({ display: "grid", gap: 0 });
export const rightsConfirmation = style({
  display: "grid",
  gap: 12,
  padding: "20px 22px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 2.5%, transparent)`,
  selectors: {
    "&:focus": { outline: `2px solid ${vars.color.accent}`, outlineOffset: 3 },
  },
});
globalStyle(`${rightsConfirmation} h2`, { margin: 0, fontSize: 18 });
globalStyle(`${rightsConfirmation} label`, {
  display: "flex",
  gap: 12,
  alignItems: "flex-start",
  lineHeight: 1.55,
  fontWeight: 500,
});
globalStyle(`${rightsConfirmation} input`, { marginTop: 5, flex: "0 0 auto" });
globalStyle(`${rightsConfirmation} p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});
export const rightsError = style({ color: `${vars.color.danger} !important` });
export const eligibility = style({
  display: "grid",
  gap: 12,
  padding: "20px 22px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 2.5%, transparent)`,
});
globalStyle(`${eligibility} h3`, { margin: 0, fontSize: 18 });
globalStyle(`${eligibility} p`, { margin: 0, color: vars.color.muted, fontSize: 15 });
export const eligibilityCriteria = style({
  display: "grid",
  gap: 14,
  margin: 0,
  padding: 0,
  listStyle: "none",
});
export const eligibilityCriterion = style({
  display: "grid",
  gap: 10,
  paddingTop: 14,
  borderTop: `1px solid ${vars.color.line}`,
});
export const eligibilityCriterionText = style({
  margin: 0,
  fontSize: 15,
  lineHeight: 1.55,
});
globalStyle(`${eligibility} ${eligibilityCriterionText}`, { color: "inherit" });
export const eligibilityExamples = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 10,
  "@media": {
    "screen and (max-width: 560px)": { gridTemplateColumns: "1fr" },
  },
});
const eligibilityExamplesHeading = style({
  display: "flex",
  gap: 6,
  margin: "0 0 4px",
  fontSize: 13,
  fontWeight: 700,
});
export const eligibilityFitsHeading = style([
  eligibilityExamplesHeading,
  { color: vars.color.positive },
]);
export const eligibilityExcludesHeading = style([
  eligibilityExamplesHeading,
  { color: vars.color.danger },
]);
export const eligibilityExampleList = style({
  display: "grid",
  gap: 4,
  margin: 0,
  paddingLeft: 18,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});
export const privacyNote = style({
  margin: "22px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.55,
});
export const formError = style({
  padding: 16,
  border: `1px solid ${vars.color.danger}`,
  color: vars.color.danger,
});
export const section = style({
  display: "grid",
  gridTemplateColumns: "minmax(220px,.42fr) minmax(0,1fr)",
  gap: 56,
  padding: "42px 0",
  borderTop: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 720px)": {
      gridTemplateColumns: "1fr",
      gap: 24,
    },
  },
});
export const sectionHeading = style({
  display: "grid",
  gridTemplateColumns: "32px minmax(0,1fr)",
  gap: 14,
  alignContent: "start",
});
globalStyle(`${sectionHeading} > span`, {
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
});
globalStyle(`${sectionHeading} h2`, { margin: 0, fontSize: 22 });
globalStyle(`${sectionHeading} p`, {
  margin: "8px 0 0",
  color: vars.color.muted,
  lineHeight: 1.5,
});
export const fields = style({ display: "grid", gap: 22 });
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
  gap: 22,
  alignItems: "start",
  "@media": {
    "screen and (max-width: 560px)": {
      gridTemplateColumns: "1fr",
    },
  },
});
export const field = style({ display: "grid", gap: 8, fontWeight: 650 });
globalStyle(`${field} input, ${field} textarea, ${field} select`, {
  width: "100%",
  padding: "13px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 450,
});
globalStyle(`${field} textarea`, { resize: "vertical", lineHeight: 1.55 });
globalStyle(`${field} select`, {
  maxHeight: "clamp(200px, 50vh, 400px)",
  overflowY: "auto",
});
export const fieldset = style({
  display: "grid",
  gap: 12,
  margin: 0,
  padding: 0,
  border: 0,
});
globalStyle(`${fieldset} legend`, { marginBottom: 10, fontWeight: 650 });
globalStyle(`${fieldset} label`, {
  display: "flex",
  alignItems: "center",
  gap: 10,
});

export const entityTypeFieldset = style([
  fieldset,
  {
    alignContent: "start",
  },
]);
globalStyle(`${entityTypeFieldset} legend`, {
  marginBottom: 8,
  fontWeight: 650,
});
globalStyle(`${entityTypeFieldset} legend span`, {
  color: vars.color.accent,
});
export const entityTypeDescription = style({
  margin: 0,
  color: vars.color.muted,
  lineHeight: 1.55,
});
export const entityTypeOptions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: "12px 28px",
});
globalStyle(`${entityTypeOptions} label`, {
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontWeight: 650,
});

export const sourceFieldset = style({
  display: "grid",
  gap: 16,
  padding: 20,
  border: `2px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 3%, transparent)`,
  margin: "8px 0",
});

export const claimFieldset = style({
  display: "grid",
  gap: 10,
  margin: 0,
  padding: 16,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 3%, transparent)`,
});

globalStyle(`${claimFieldset} label`, {
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  alignItems: "start",
  gap: 12,
  fontWeight: 650,
});

globalStyle(`${claimFieldset} input`, {
  width: 18,
  height: 18,
  marginTop: 2,
});

globalStyle(`${claimFieldset} span`, {
  display: "grid",
  gap: 5,
});

globalStyle(`${claimFieldset} small`, {
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 450,
  lineHeight: 1.5,
});

globalStyle(`${sourceFieldset} legend`, {
  marginBottom: 6,
  padding: "0 8px",
  fontWeight: 700,
  fontSize: 15,
  color: vars.color.ink,
});

export const fieldLabel = style({ fontWeight: 650 });
export const fieldHint = style({
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const combobox = style({ display: "grid", gap: 10 });

export const chips = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const chip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "5px 10px 5px 12px",
  background: vars.color.accentSoft,
  border: `1px solid ${vars.color.accent}`,
  borderRadius: vars.radius.round,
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
    "&:hover": { color: vars.color.ink },
  },
});

export const comboboxControl = style({ position: "relative" });

export const comboboxInput = style({
  width: "100%",
  padding: "13px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 450,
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
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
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
    "&:hover": { background: vars.color.soft },
  },
});

export const comboboxOptionCustom = style({
  color: vars.color.muted,
  fontStyle: "italic",
});
export const coordinates = style({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 16,
  "@media": { "screen and (max-width: 520px)": { gridTemplateColumns: "1fr" } },
});
export const pinActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});
export const locationMap = style({
  height: 280,
  borderRadius: vars.radius.control,
  overflow: "hidden",
  border: `1px solid ${vars.color.lineStrong}`,
});
globalStyle(`${locationMap} .maplibregl-map`, { width: "100%", height: "100%" });
export const mapHint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
});
export const error = style({ color: vars.color.danger, fontSize: 13, fontWeight: 600 });
export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
  paddingTop: 30,
  borderTop: `1px solid ${vars.color.line}`,
});
