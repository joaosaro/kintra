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
export const startCta = style({
  display: "grid",
  justifyItems: "center",
  gap: 12,
  minWidth: 270,
  "@media": {
    "screen and (max-width: 720px)": {
      width: "100%",
      justifyItems: "stretch",
    },
  },
});
export const startIllustration = style({
  position: "relative",
  width: 168,
  height: 112,
  color: vars.color.ink,
  "@media": {
    "screen and (max-width: 720px)": {
      justifySelf: "center",
    },
  },
});
export const illustrationMap = style({
  position: "absolute",
  inset: "30px 30px 14px 18px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: "0 12px 24px rgba(17, 24, 39, 0.08)",
  overflow: "hidden",
});
globalStyle(`${illustrationMap} i:first-child`, {
  position: "absolute",
  top: 18,
  right: -18,
  width: 116,
  height: 42,
  borderTop: `2px solid ${vars.color.positive}`,
  borderRadius: "50%",
  transform: "rotate(-18deg)",
});
globalStyle(`${illustrationMap} i:last-child`, {
  position: "absolute",
  left: 18,
  bottom: 14,
  width: 42,
  height: 20,
  borderTop: `2px solid ${vars.color.info}`,
  borderRadius: "50%",
  transform: "rotate(16deg)",
});
export const illustrationSpark = style({
  position: "absolute",
  top: 6,
  right: 16,
  width: 38,
  height: 38,
  display: "grid",
  placeItems: "center",
  borderRadius: 8,
  background: vars.color.warningSoft,
  color: vars.color.warning,
  boxShadow: "0 10px 20px rgba(138, 90, 18, 0.12)",
});
globalStyle(`${illustrationSpark} svg`, {
  width: 22,
  height: 22,
});
const illustrationPersonBase = {
  position: "absolute",
  width: 28,
  height: 38,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "999px 999px 8px 8px",
  background: vars.color.white,
  boxShadow: "0 10px 18px rgba(17, 24, 39, 0.1)",
} as const;
export const illustrationPersonOne = style({
  ...illustrationPersonBase,
  left: 4,
  top: 46,
  background: vars.color.positiveSoft,
});
export const illustrationPersonTwo = style({
  ...illustrationPersonBase,
  right: 8,
  top: 58,
  background: vars.color.infoSoft,
});
export const illustrationPersonThree = style({
  ...illustrationPersonBase,
  left: 58,
  top: 8,
  background: vars.color.soft,
});
export const illustrationPath = style({
  position: "absolute",
  left: 34,
  bottom: 24,
  width: 92,
  height: 34,
  borderBottom: `2px dashed ${vars.color.lineStrong}`,
  borderRadius: "50%",
  transform: "rotate(-4deg)",
});
export const filters = style({
  display: "grid",
  gridTemplateColumns: "minmax(220px, 1fr) repeat(3, minmax(140px, 190px)) auto",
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
  alignContent: "space-between",
  gap: 18,
  minHeight: 310,
  padding: 18,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: `linear-gradient(180deg, ${vars.color.white} 0%, ${vars.color.paper} 100%)`,
  boxShadow: "0 18px 42px rgba(17, 24, 39, 0.08)",
  overflow: "hidden",
});
export const cardTop = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 138px",
  gap: 16,
  alignItems: "start",
  minHeight: 124,
  "@media": {
    "screen and (max-width: 520px)": {
      gridTemplateColumns: "1fr",
    },
  },
});
export const cardMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  color: vars.color.muted,
  fontSize: 13,
});
export const categoryIllustration = style({
  position: "relative",
  width: 138,
  height: 116,
  justifySelf: "end",
  color: "var(--idea-category-fg)",
  "@media": {
    "screen and (max-width: 520px)": {
      justifySelf: "start",
    },
  },
});
export const categoryIllustrationHalo = style({
  position: "absolute",
  inset: "8px 0 0 24px",
  borderRadius: 8,
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--idea-category-bg) 85%, white), rgba(255, 255, 255, 0.72))",
});
export const categoryIllustrationPanel = style({
  position: "absolute",
  right: 10,
  bottom: 6,
  width: 104,
  height: 74,
  border: "1px solid color-mix(in srgb, var(--idea-category-fg) 30%, transparent)",
  borderRadius: 8,
  background: "rgba(255, 255, 255, 0.74)",
  boxShadow: "0 16px 28px rgba(17, 24, 39, 0.12)",
  overflow: "hidden",
});
globalStyle(`${categoryIllustrationPanel} i`, {
  position: "absolute",
  display: "block",
  borderRadius: 8,
  background: "color-mix(in srgb, var(--idea-category-fg) 18%, transparent)",
});
globalStyle(`${categoryIllustrationPanel} i:nth-child(1)`, {
  left: 14,
  top: 14,
  width: 58,
  height: 8,
});
globalStyle(`${categoryIllustrationPanel} i:nth-child(2)`, {
  left: 14,
  top: 32,
  width: 76,
  height: 8,
});
globalStyle(`${categoryIllustrationPanel} i:nth-child(3)`, {
  left: 14,
  top: 50,
  width: 42,
  height: 8,
});
export const categoryIllustrationMark = style({
  position: "absolute",
  left: 2,
  top: 4,
  display: "grid",
  width: 74,
  height: 74,
  placeItems: "center",
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: "0 16px 30px rgba(17, 24, 39, 0.14)",
});
globalStyle(`${categoryIllustrationMark} > span`, {
  width: 54,
  height: 54,
});
globalStyle(`${categoryIllustrationMark} svg`, {
  width: 30,
  height: 30,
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
