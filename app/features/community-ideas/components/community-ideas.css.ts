import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 1120px)",
  margin: "0 auto",
  padding: "clamp(42px,7vw,82px) 0 88px",
});
export const header = style({
  display: "flex",
  alignItems: "end",
  justifyContent: "space-between",
  gap: 28,
  paddingBottom: 32,
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 720px)": { alignItems: "start", flexDirection: "column" },
  },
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
  fontSize: "clamp(38px,6vw,68px)",
  fontWeight: 540,
  lineHeight: 1,
});
globalStyle(`${header} p`, { maxWidth: 660, color: vars.color.muted, lineHeight: 1.6 });
export const primary = style({
  minHeight: 48,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 18px",
  borderRadius: vars.radius.control,
  background: vars.color.ink,
  color: vars.color.white,
  fontWeight: 750,
});
export const secondary = style({
  minHeight: 42,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 700,
  cursor: "pointer",
});
export const filters = style({
  display: "grid",
  gridTemplateColumns: "minmax(220px, 1fr) repeat(2, minmax(160px, 220px)) auto",
  gap: 12,
  padding: "24px 0",
  "@media": {
    "screen and (max-width: 760px)": { gridTemplateColumns: "1fr" },
  },
});
globalStyle(`${filters} input, ${filters} select`, {
  minHeight: "44px",
  width: "100%",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  padding: "0 12px",
});
export const grid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "@media": {
    "screen and (max-width: 760px)": { gridTemplateColumns: "1fr" },
  },
});
export const card = style({
  display: "grid",
  gap: 16,
  padding: 20,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
});
export const cardMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  color: vars.color.muted,
  fontSize: 13,
});
export const pill = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 28,
  padding: "0 10px",
  borderRadius: vars.radius.round,
  background: vars.color.positiveSoft,
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
});
globalStyle(`${card} h2`, { margin: 0, fontSize: 24, lineHeight: 1.15 });
globalStyle(`${card} p`, { margin: 0, color: vars.color.muted, lineHeight: 1.55 });
export const needs = style({ display: "flex", flexWrap: "wrap", gap: 8 });
export const actions = style({ display: "flex", flexWrap: "wrap", gap: 10 });
export const empty = style({
  padding: "48px 0",
  maxWidth: 560,
});
globalStyle(`${empty} h2`, { margin: "0 0 10px", fontSize: 28 });
globalStyle(`${empty} p`, { margin: 0, color: vars.color.muted, lineHeight: 1.6 });
export const form = style({
  display: "grid",
  gap: 22,
  maxWidth: 760,
  paddingTop: 30,
});
export const field = style({ display: "grid", gap: 8 });
globalStyle(`${field} label`, { fontWeight: 750 });
globalStyle(`${field} input, ${field} select, ${field} textarea`, {
  width: "100%",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  padding: "12px",
});
globalStyle(`${field} textarea`, { minHeight: 132, resize: "vertical" });
export const hint = style({ margin: 0, color: vars.color.muted, fontSize: 14, lineHeight: 1.45 });
export const error = style({ margin: 0, color: vars.color.danger, fontSize: 14, fontWeight: 700 });
export const checkGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 10,
  "@media": {
    "screen and (max-width: 620px)": { gridTemplateColumns: "1fr" },
  },
});
export const checkbox = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  minHeight: 42,
  padding: "0 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
});
globalStyle(`${checkbox} input`, {
  width: 16,
  height: 16,
  flex: "0 0 16px",
  margin: 0,
  padding: 0,
});
export const detailLayout = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(280px, 340px)",
  gap: 28,
  paddingTop: 28,
  "@media": {
    "screen and (max-width: 860px)": { gridTemplateColumns: "1fr" },
  },
});
export const section = style({
  padding: "24px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});
globalStyle(`${section} h2`, { margin: "0 0 14px", fontSize: 24 });
globalStyle(`${section} p`, { color: vars.color.muted, lineHeight: 1.6 });
export const sidePanel = style({
  display: "grid",
  alignContent: "start",
  gap: 18,
});
export const panel = style({
  padding: 18,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
});
globalStyle(`${panel} h2`, { margin: "0 0 14px", fontSize: 20 });
export const stack = style({ display: "grid", gap: 12 });
export const timelineItem = style({
  padding: "0 0 16px",
  borderBottom: `1px solid ${vars.color.line}`,
});
globalStyle(`${timelineItem} p`, { margin: "6px 0 0", color: vars.color.ink });
globalStyle(`${timelineItem} small`, { color: vars.color.muted });
export const notice = style({
  marginTop: 20,
  padding: "13px 15px",
  borderLeft: `3px solid ${vars.color.positive}`,
  background: vars.color.positiveSoft,
});
export const dangerNotice = style({
  marginTop: 20,
  padding: "13px 15px",
  borderLeft: `3px solid ${vars.color.danger}`,
  background: vars.color.dangerSoft,
});
