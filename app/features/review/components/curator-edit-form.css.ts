import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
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
  margin: "0 0 10px",
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

globalStyle(`${header} h1`, {
  margin: 0,
  fontSize: "clamp(28px, 5vw, 44px)",
  fontWeight: 520,
  letterSpacing: "-.04em",
  lineHeight: 1.1,
});

export const form = style({ display: "grid", gap: 0 });

export const formError = style({
  padding: 14,
  marginTop: 20,
  border: "1px solid #b94f34",
  borderRadius: 6,
  color: "#8f341f",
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

export const fields = style({ display: "grid", gap: 16 });

export const field = style({
  display: "grid",
  gap: 6,
});

globalStyle(`${field} > label, ${field} > span`, {
  fontSize: 13,
  fontWeight: 650,
  color: vars.color.muted,
});

globalStyle(`${field} input[type="text"], ${field} input[type="url"], ${field} input[type="email"], ${field} textarea`, {
  display: "block",
  width: "100%",
  padding: "9px 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 6,
  font: "inherit",
  fontSize: 15,
  background: "#fff",
  boxSizing: "border-box",
});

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
  color: "#b94f34",
});

export const radioGroup = style({ display: "grid", gap: 8 });

globalStyle(`${radioGroup} label`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 15,
  cursor: "pointer",
});

export const photoList = style({ display: "flex", gap: 12, flexWrap: "wrap" });

export const photoItem = style({
  display: "grid",
  gap: 6,
  fontSize: 13,
});

globalStyle(`${photoItem} img`, {
  width: 160,
  height: 120,
  objectFit: "cover",
  borderRadius: 6,
  border: `1px solid ${vars.color.line}`,
  display: "block",
});

globalStyle(`${photoItem} label`, {
  display: "flex",
  alignItems: "center",
  gap: 6,
  color: vars.color.muted,
  cursor: "pointer",
});

export const upload = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  padding: "9px 14px",
  border: `1px dashed ${vars.color.line}`,
  borderRadius: 6,
  fontSize: 14,
  cursor: "pointer",
  marginTop: 8,
});

globalStyle(`${upload} input[type="file"]`, { display: "none" });

export const actions = style({
  display: "flex",
  alignItems: "center",
  gap: 16,
  paddingTop: 32,
});

export const saveBtn = style({
  padding: "10px 22px",
  border: "none",
  borderRadius: 7,
  background: vars.color.positive,
  color: "#fff",
  font: "inherit",
  fontWeight: 650,
  fontSize: 15,
  cursor: "pointer",
  selectors: { "&:hover": { opacity: 0.9 } },
});

export const cancelLink = style({
  fontSize: 14,
  color: vars.color.muted,
  textDecoration: "none",
  selectors: { "&:hover": { color: vars.color.ink } },
});
