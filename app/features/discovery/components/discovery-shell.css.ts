import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const page = style({
  height: "100svh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": { height: "auto", minHeight: "100svh", overflow: "visible" },
  },
});
export const shell = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(420px,45vw) minmax(0,1fr)",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "1fr",
      flex: "none",
      overflow: "visible",
    },
  },
});
export const paneWrapper = style({
  display: "contents",
});
export const mobileHidden = style({
  "@media": {
    "screen and (max-width: 900px)": { display: "none" },
  },
});
export const toggleButton = style({
  display: "none",
  "@media": {
    "screen and (max-width: 900px)": {
      display: "flex",
      alignItems: "center",
      gap: 8,
      position: "fixed",
      bottom: "calc(20px + env(safe-area-inset-bottom))",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: zIndex.fab,
      padding: "13px 24px",
      background: vars.color.ink,
      color: vars.color.paper,
      border: 0,
      borderRadius: vars.radius.round,
      fontFamily: "inherit",
      fontSize: 15,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow: "0 4px 20px rgba(0,0,0,.30)",
      whiteSpace: "nowrap",
    },
  },
});

export const toggleButtonHidden = style({
  "@media": {
    "screen and (max-width: 900px)": {
      display: "none",
    },
  },
});

export const initiativePane = style({
  minWidth: 0,
  height: "100%",
  overflowY: "auto",
  padding: 28,
  boxSizing: "border-box",
  background: "linear-gradient(180deg, rgba(244,205,103,.18), rgba(255,253,250,.92) 38%), #fffdfa",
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
  color: vars.color.positive,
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
  background: "rgba(255,255,255,.72)",
});

export const initiativeBlockIcon = style({
  display: "inline-grid",
  width: 34,
  height: 34,
  placeItems: "center",
  marginBottom: 12,
  borderRadius: vars.radius.round,
  background: vars.color.positiveSoft,
  color: vars.color.positive,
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
  boxShadow: "0 18px 42px rgba(45, 38, 24, .08)",
});

export const initiativeMapCard = style({
  display: "grid",
  gap: 14,
  marginTop: 10,
  padding: 18,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 12,
  background: "rgba(255,255,255,.82)",
  boxShadow: "0 18px 42px rgba(45, 38, 24, .08)",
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
  color: vars.color.positive,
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
  color: "#30363d",
  lineHeight: 1.6,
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
  background: "rgba(255,255,255,.72)",
  color: vars.color.ink,
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
});

globalStyle(`${initiativeRail} button[aria-pressed="true"]`, {
  borderColor: vars.color.positive,
  background: vars.color.positiveSoft,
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
