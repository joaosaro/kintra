import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100svh",
  background: vars.color.paper,
});

/** Keeps the line breaks people typed in textareas. */
export const multiline = style({
  whiteSpace: "pre-line",
});

export const refinementSortControls = style({
  display: "flex",
  flexShrink: 0,
  gap: 6,
  marginLeft: "auto",
});

export const resultsHeader = style({
  minHeight: 58,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  padding: "8px 0",
  borderBottom: "1px solid " + vars.color.line,
  "@media": {
    "screen and (max-width: 620px)": {
      display: "grid",
      padding: "8px 0",
    },
  },
});

export const resultsHeaderActions = style({
  display: "flex",
  alignItems: "center",
  gap: 4,
  "@media": {
    "screen and (max-width: 620px)": {
      width: "100%",
      justifyContent: "space-between",
    },
  },
});

globalStyle(`${resultsHeader} > div`, {
  display: "flex",
  alignItems: "baseline",
  gap: 8,
});
globalStyle(`${resultsHeader} span`, {
  color: vars.color.muted,
  fontSize: 12,
});

export const ideasBody = style({
  width: "min(948px, 100%)",
  margin: "0 auto",
  padding: "0 24px 84px",
  boxSizing: "border-box",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 96px",
    },
  },
});

export const ideaList = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 300px), 1fr))",
  gap: 16,
  paddingTop: 16,
});

export const loadingList = style({
  display: "grid",
  gap: 10,
  padding: 18,
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${loadingList} > span`, {
  display: "block",
  height: 110,
  borderRadius: vars.radius.control,
  background: vars.color.soft,
});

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
    "screen and (max-width: 720px)": {
      alignItems: "start",
      flexDirection: "column",
    },
  },
});

export const eyebrow = style({
  margin: "0 0 10px",
  color: vars.color.accent,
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
globalStyle(`${header} p`, {
  maxWidth: 660,
  color: vars.color.muted,
  lineHeight: 1.6,
});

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
  boxShadow: "0 12px 24px rgba(24, 24, 24, 0.08)",
  overflow: "hidden",
});

globalStyle(`${illustrationMap} i:first-child`, {
  position: "absolute",
  top: 18,
  right: -18,
  width: 116,
  height: 42,
  borderTop: `2px solid ${vars.color.accent}`,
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
  boxShadow: "0 10px 18px rgba(24, 24, 24, 0.1)",
} as const;

export const illustrationPersonOne = style({
  ...illustrationPersonBase,
  left: 4,
  top: 46,
  background: vars.color.accentSoft,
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

export const grid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 16,
  "@media": {
    "screen and (max-width: 760px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const card = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 84px",
  gap: 10,
  alignContent: "start",
  minHeight: 0,
  padding: 16,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
  overflow: "hidden",
});

export const cardTop = style({
  display: "contents",
});

export const cardMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  gridColumn: 1,
  color: vars.color.muted,
  fontSize: 11,
});

export const categoryIllustration = style({
  position: "relative",
  gridColumn: 2,
  gridRow: "1 / span 3",
  width: 78,
  height: 78,
  alignSelf: "start",
  justifySelf: "end",
  color: "var(--idea-category-fg)",
  "@media": {
    "screen and (max-width: 520px)": {
      justifySelf: "end",
    },
  },
});

export const categoryIllustrationHalo = style({
  position: "absolute",
  inset: 0,
  borderRadius: 8,
  background:
    "linear-gradient(135deg, color-mix(in srgb, var(--idea-category-bg) 85%, white), rgba(255, 255, 255, 0.72))",
});

export const categoryIllustrationPanel = style({
  display: "none",
  border: "1px solid color-mix(in srgb, var(--idea-category-fg) 30%, transparent)",
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 74%, transparent)`,
  boxShadow: "0 16px 28px rgba(24, 24, 24, 0.12)",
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
  inset: 8,
  display: "grid",
  width: "auto",
  height: "auto",
  placeItems: "center",
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: "0 8px 20px rgba(24, 24, 24, 0.10)",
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
  background: vars.color.accentSoft,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
});

globalStyle(`${card} > div:nth-child(2)`, {
  gridColumn: 1,
});
globalStyle(`${card} h2`, {
  margin: 0,
  fontSize: 18,
  lineHeight: 1.2,
});
globalStyle(`${card} p`, {
  display: "-webkit-box",
  margin: "5px 0 0",
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const needs = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const stagePill = style([
  pill,
  {
    minHeight: 24,
    padding: "0 8px",
    fontSize: 11,
  },
]);

export const locationMeta = style({
  display: "inline-flex",
  minWidth: 0,
  alignItems: "center",
  gap: 4,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${locationMeta} svg`, {
  width: 12,
  height: 12,
  flex: "0 0 12px",
});

export const ideaSignals = style({
  gridColumn: 1,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  color: vars.color.muted,
  fontSize: 12,
});

globalStyle(`${ideaSignals} strong`, {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  color: vars.color.accent,
});
globalStyle(`${ideaSignals} svg`, {
  width: 14,
  height: 14,
});

export const actions = style({
  gridColumn: "1 / -1",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
});

export const updatedMeta = style({
  marginLeft: "auto",
  color: vars.color.muted,
  fontSize: 11,
});

export const empty = style({
  display: "grid",
  justifyItems: "start",
  gap: 10,
  padding: "48px 0",
  maxWidth: 560,
});

export const emptyActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${empty} > svg`, {
  width: 28,
  height: 28,
  color: vars.color.accent,
});
globalStyle(`${empty} h2`, {
  margin: 0,
  fontSize: 24,
});
globalStyle(`${empty} p`, {
  margin: 0,
  color: vars.color.muted,
  lineHeight: 1.6,
});

export const form = style({
  display: "grid",
  gap: 22,
  maxWidth: 760,
  paddingTop: 30,
});

export const field = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${field} label`, {
  fontWeight: 750,
});
globalStyle(`${field} input, ${field} select, ${field} textarea`, {
  width: "100%",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  padding: "12px",
});
globalStyle(`${field} textarea`, {
  minHeight: 132,
  resize: "vertical",
});

export const reviewDecisionForm = style({
  display: "grid",
  gap: 16,
  marginTop: 12,
  paddingTop: 20,
  borderTop: `1px solid ${vars.color.line}`,
});

export const checkboxRow = style({
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
});

export const hint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const error = style({
  margin: 0,
  color: vars.color.danger,
  fontSize: 14,
  fontWeight: 700,
});

export const checkGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 10,
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "1fr",
    },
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
    "screen and (max-width: 860px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const section = style({
  padding: "24px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${section} h2`, {
  margin: "0 0 14px",
  fontSize: 24,
});
globalStyle(`${section} p`, {
  color: vars.color.muted,
  lineHeight: 1.6,
});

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

globalStyle(`${panel} h2`, {
  margin: "0 0 14px",
  fontSize: 20,
});

export const stack = style({
  display: "grid",
  gap: 12,
});

export const timelineItem = style({
  padding: "0 0 16px",
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${timelineItem} p`, {
  margin: "6px 0 0",
  color: vars.color.ink,
});
globalStyle(`${timelineItem} small`, {
  color: vars.color.muted,
});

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

export const memberRow = style({
  display: "grid",
  gridTemplateColumns: "36px minmax(0, 1fr)",
  gap: 10,
  alignItems: "start",
});

export const memberAvatar = style({
  display: "grid",
  width: 36,
  height: 36,
  placeItems: "center",
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  color: "white",
  fontSize: 12,
  fontWeight: 800,
  overflow: "hidden",
});

globalStyle(`${memberAvatar} img`, {
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

export const hiddenAvatars = style({
  display: "flex",
  paddingLeft: 8,
  filter: "blur(4px)",
  userSelect: "none",
});

globalStyle(`${hiddenAvatars} span`, {
  width: 32,
  height: 32,
  marginLeft: -8,
  border: `2px solid ${vars.color.paper}`,
  borderRadius: vars.radius.round,
  background: vars.color.accent,
});

globalStyle(`${hiddenAvatars} span:nth-child(2n)`, {
  background: vars.color.ink,
});

export const hiddenMembers = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  alignItems: "center",
});
