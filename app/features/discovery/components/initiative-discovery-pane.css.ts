import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const initiativePane = style({
  minWidth: 0,
  height: "100%",
  overflowY: "auto",
  padding: 28,
  boxSizing: "border-box",
  background: vars.color.soft,
  "@media": {
    "screen and (max-width: 900px)": {
      minHeight: 0,
      padding: "18px 16px 92px",
    },
  },
});

export const initiativeHeader = style({
  maxWidth: 680,
  padding: "10px 0 22px",
});

globalStyle(`${initiativeHeader} p`, {
  margin: "0 0 8px",
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  lineHeight: 1.4,
});

globalStyle(`${initiativeHeader} h2`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 44,
  lineHeight: 1,
  fontWeight: 780,
  letterSpacing: 0,
});

export const initiativeGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 14,
  marginTop: 14,
  "@media": {
    "screen and (max-width: 720px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const initiativeBlock = style({
  minWidth: 0,
  padding: 18,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
});

export const initiativeBlockIcon = style({
  display: "inline-grid",
  width: 34,
  height: 34,
  placeItems: "center",
  marginBottom: 12,
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accent,
});

globalStyle(`${initiativeBlockIcon} svg`, {
  width: 18,
  height: 18,
});

globalStyle(`${initiativeBlock} h3`, {
  margin: "0 0 12px",
  color: vars.color.ink,
  fontSize: 16,
});

export const initiativeChips = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${initiativeChips} span`, {
  maxWidth: "100%",
  padding: "7px 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.25,
});

export const featuredInitiative = style({
  display: "grid",
  gap: 14,
  marginTop: 14,
  padding: 22,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
});

export const initiativeMapCard = style({
  display: "grid",
  gap: 14,
  marginTop: 10,
  padding: 18,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 12,
  background: `color-mix(in srgb, ${vars.color.white} 82%, transparent)`,
  boxShadow: vars.shadow.floating,
});

export const initiativeMapHeader = style({
  display: "flex",
  alignItems: "flex-end",
  justifyContent: "space-between",
  gap: 16,
  "@media": {
    "screen and (max-width: 720px)": {
      flexDirection: "column",
      alignItems: "stretch",
    },
  },
});

globalStyle(`${initiativeMapHeader} h3`, {
  margin: "4px 0 0",
  color: vars.color.ink,
  fontSize: 24,
  lineHeight: 1.1,
});

export const initiativeMapMeta = style({
  display: "grid",
  gap: 4,
  minWidth: "fit-content",
  padding: "12px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 10,
  background: vars.color.paper,
});

globalStyle(`${initiativeMapMeta} span`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".03em",
  textTransform: "uppercase",
});

globalStyle(`${initiativeMapMeta} strong`, {
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.35,
});

export const initiativeMapFrame = style({
  height: 320,
  overflow: "hidden",
  borderRadius: 12,
  border: `1px solid ${vars.color.line}`,
  background: vars.color.white,
  "@media": {
    "screen and (max-width: 900px)": {
      height: 280,
    },
  },
});

export const featuredEyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: ".04em",
  textTransform: "uppercase",
});

globalStyle(`${featuredInitiative} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 28,
  lineHeight: 1.1,
});

globalStyle(`${featuredInitiative} p`, {
  margin: 0,
  color: vars.color.ink,
  lineHeight: 1.6,
  whiteSpace: "pre-line",
});

globalStyle(`${featuredInitiative} dl`, {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 12,
  margin: 0,
});

globalStyle(`${featuredInitiative} dt`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
});

globalStyle(`${featuredInitiative} dd`, {
  margin: "4px 0 0",
  color: vars.color.ink,
  lineHeight: 1.45,
});

export const initiativeRail = style({
  display: "grid",
  gap: 8,
  marginTop: 14,
});

globalStyle(`${initiativeRail} button`, {
  display: "flex",
  width: "100%",
  minHeight: 54,
  alignItems: "center",
  justifyContent: "space-between",
  gap: 14,
  padding: "10px 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
  color: vars.color.ink,
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
});

globalStyle(`${initiativeRail} button[aria-pressed="true"]`, {
  borderColor: vars.color.accent,
  background: vars.color.accentSoft,
});

globalStyle(`${initiativeRail} strong`, {
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${initiativeRail} span`, {
  flex: "0 0 auto",
  color: vars.color.muted,
  fontSize: 12,
});
