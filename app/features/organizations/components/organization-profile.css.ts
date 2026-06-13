import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  backgroundColor: vars.color.paper,
});

export const main = style({
  minWidth: 0,
  width: "min(100% - 48px, 1120px)",
  margin: "0 auto",
  padding: "28px 0 52px",
  "@media": {
    "screen and (max-width: 620px)": {
      width: "min(100% - 32px, 1120px)",
      padding: "20px 0 40px",
    },
  },
});

export const topBar = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 28,
});

export const back = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
});

globalStyle(`${back} svg`, {
  width: 18,
});

export const editLink = style({
  fontSize: 13,
  fontWeight: 650,
  padding: "6px 12px",
  border: `1px solid currentColor`,
  borderRadius: 6,
  textDecoration: "none",
  color: "inherit",
  opacity: 0.5,
  selectors: {
    "&:hover": {
      opacity: 1,
    },
  },
});

export const hero = style({
  display: "grid",
  gap: 24,
  paddingBottom: 32,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const identity = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 16,
});

globalStyle(`${identity} > div`, {
  minWidth: 0,
});

export const logo = style({
  width: 72,
  height: 72,
  flex: "0 0 auto",
  objectFit: "contain",
  padding: 8,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 10,
  background: "#fff",
  boxSizing: "border-box",
  "@media": {
    "screen and (max-width: 620px)": {
      width: 60,
      height: 60,
      padding: 6,
    },
  },
});

export const logoFallback = style({
  width: 72,
  height: 72,
  flex: "0 0 auto",
  display: "grid",
  placeItems: "center",
  borderRadius: 10,
  "@media": {
    "screen and (max-width: 620px)": {
      width: 60,
      height: 60,
    },
  },
});

globalStyle(`${logoFallback} > span`, {
  background: "rgba(255,255,255,.32)",
});

export const category = style({
  margin: "0 0 10px",
  color: vars.color.positive,
  fontWeight: 750,
});

export const title = style({
  margin: 0,
  fontSize: "clamp(38px,5vw,64px)",
  lineHeight: 0.95,
  letterSpacing: "-.055em",
});

export const meta = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 7,
  alignItems: "center",
  marginTop: 12,
  color: vars.color.muted,
});

globalStyle(`${meta} svg`, {
  width: 18,
});

export const description = style({
  maxWidth: 760,
  margin: 0,
  fontSize: 18,
  lineHeight: 1.6,
});

export const categoryList = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${categoryList} span`, {
  padding: "7px 11px",
  border: "1px solid rgba(62,124,56,.22)",
  borderRadius: 999,
  color: "#4d7a45",
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  marginTop: 24,
  "@media": {
    "screen and (max-width: 620px)": {
      flexDirection: "column",
    },
  },
});

globalStyle(`${actions} a, ${actions} button`, {
  display: "inline-flex",
  minHeight: 48,
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  padding: "0 18px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  fontWeight: 750,
});

globalStyle(`${actions} svg`, { width: 18, height: 18 });

export const primary = style({
  background: `${vars.color.ink} !important`,
  color: "white",
});

export const savedActive = style({
  background: `${vars.color.positive} !important`,
  borderColor: `${vars.color.positive} !important`,
  color: "white",
});

export const heroImage = style({
  width: "100%",
  minHeight: 320,
  maxHeight: 520,
  objectFit: "cover",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
});

export const heroFallback = style({
  minHeight: 320,
  display: "grid",
  placeItems: "center",
  borderRadius: 14,
});

globalStyle(`${heroFallback} > span`, {
  width: 104,
  height: 104,
  background: "rgba(255,255,255,.36)",
});

export const tabs = style({
  display: "flex",
  gap: 34,
  overflowX: "auto",
  padding: "22px 0 14px",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const section = style({
  padding: "32px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const heading = style({
  margin: "0 0 16px",
  fontSize: 22,
});

export const subheading = style({
  margin: "0 0 14px",
  fontSize: 16,
  fontWeight: 750,
});

export const body = style({
  lineHeight: 1.7,
  color: "#30363d",
});

export const tags = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  marginTop: 20,
});

globalStyle(`${tags} span`, {
  padding: "7px 11px",
  border: "1px solid rgba(62,124,56,.22)",
  borderRadius: 999,
  color: "#4d7a45",
});

export const info = style({
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  "@media": {
    "screen and (max-width: 800px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const activities = style({
  display: "grid",
  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
  gap: 14,
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const activity = style({
  display: "grid",
  gridTemplateColumns: "100px minmax(0,1fr)",
  gap: 14,
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "white",
});

export const activityImage = style({
  minHeight: 110,
  borderRadius: 7,
  background: "linear-gradient(145deg,#d4a660,#6b4a2c)",
});

globalStyle(`${activity} h3`, {
  margin: "6px 0",
  fontSize: 16,
});

globalStyle(`${activity} p`, {
  margin: 0,
  color: vars.color.muted,
  lineHeight: 1.45,
});

export const publicPosition = style({
  marginTop: 28,
});

globalStyle(`${publicPosition} h3`, {
  margin: "0 0 12px",
  fontSize: 16,
});

export const infoSection = style({
  marginTop: 32,
});

export const quote = style({
  margin: "0 0 24px",
  padding: "20px 0",
  borderTop: `1px solid ${vars.color.line}`,
  borderBottom: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  textAlign: "center",
  lineHeight: 1.6,
});

export const support = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${support} a`, {
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) auto",
  gap: 10,
  padding: "14px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${support} span`, {
  display: "grid",
  gap: 3,
  color: vars.color.muted,
});

globalStyle(`${support} strong`, {
  color: vars.color.ink,
});

export const mapSection = style({
  height: 420,
  overflow: "hidden",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 900px)": {
      height: 360,
    },
  },
});
