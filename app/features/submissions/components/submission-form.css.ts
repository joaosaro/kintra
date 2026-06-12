import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 980px)",
  margin: "0 auto",
  padding: "clamp(48px, 7vw, 92px) 0 96px",
});
export const intro = style({ maxWidth: 760, marginBottom: 56 });
export const eyebrow = style({
  margin: "0 0 14px",
  color: vars.color.positive,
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
export const formError = style({
  padding: 16,
  border: "1px solid #b94f34",
  color: "#8f341f",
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
  color: vars.color.positive,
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
export const field = style({ display: "grid", gap: 8, fontWeight: 650 });
globalStyle(`${field} input, ${field} textarea, ${field} select`, {
  width: "100%",
  padding: "13px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: "#fff",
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

export const sourceFieldset = style({
  display: "grid",
  gap: 16,
  padding: 20,
  border: `2px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: "rgba(62, 124, 56, 0.03)",
  margin: "8px 0",
});
globalStyle(`${sourceFieldset} legend`, {
  marginBottom: 6,
  padding: "0 8px",
  fontWeight: 700,
  fontSize: 15,
  color: vars.color.ink,
});

export const fieldLabel = style({ fontWeight: 650 });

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
  background: "#f0f7ef",
  border: `1px solid ${vars.color.positive}`,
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
  background: "#fff",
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
  background: "#fff",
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
    "&:hover": { background: "#f5f5f3" },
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
export const mapToggle = style({
  justifySelf: "start",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "8px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: "#fff",
  color: vars.color.muted,
  font: "inherit",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  selectors: { "&:hover": { color: vars.color.ink } },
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
export const error = style({ color: "#a33c24", fontSize: 13, fontWeight: 600 });
export const logoField = style({
  gridColumn: 2,
  display: "grid",
  gap: 16,
  "@media": { "screen and (max-width: 720px)": { gridColumn: 1 } },
});
export const logoPreview = style({
  display: "flex",
  alignItems: "center",
  gap: 14,
});
globalStyle(`${logoPreview} img`, {
  width: 96,
  height: 96,
  objectFit: "contain",
  padding: 8,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "#fff",
  boxSizing: "border-box",
});
globalStyle(`${logoPreview} label`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
  color: vars.color.muted,
});
export const photoList = style({
  gridColumn: 2,
  display: "grid",
  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
  gap: 12,
  "@media": {
    "screen and (max-width: 720px)": { gridColumn: 1 },
    "screen and (max-width: 520px)": { gridTemplateColumns: "1fr" },
  },
});
export const photo = style({
  display: "grid",
  gap: 8,
  padding: 10,
  border: `1px solid ${vars.color.line}`,
});
globalStyle(`${photo} img`, {
  width: "100%",
  aspectRatio: "4/3",
  objectFit: "cover",
});
globalStyle(`${photo} span`, { overflowWrap: "anywhere", fontSize: 13 });
export const upload = style({
  gridColumn: 2,
  display: "grid",
  gap: 8,
  "@media": { "screen and (max-width: 720px)": { gridColumn: 1 } },
});
export const logoUpload = style([
  upload,
  {
    gridColumn: "auto",
  },
]);
globalStyle(`${upload} > span`, { fontWeight: 650 });
export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
  paddingTop: 30,
  borderTop: `1px solid ${vars.color.line}`,
});
globalStyle(`${actions} button, ${actions} a`, {
  minHeight: 46,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 18px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "#fff",
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 700,
  cursor: "pointer",
});
export const primary = style({
  borderColor: `${vars.color.ink} !important`,
  background: `${vars.color.ink} !important`,
  color: "#fff !important",
});
