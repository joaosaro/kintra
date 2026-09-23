import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 920px)",
  margin: "0 auto",
  padding: "clamp(56px, 8vw, 104px) 0 80px",
});

export const intro = style({
  maxWidth: 620,
  paddingBottom: 36,
  borderBottom: `1px solid ${vars.color.line}`,
});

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
  fontSize: "clamp(46px, 8vw, 82px)",
  fontWeight: 520,
  letterSpacing: "-.055em",
  lineHeight: 0.95,
});

export const description = style({
  maxWidth: 480,
  margin: "22px 0 0",
  color: vars.color.muted,
  fontSize: 17,
  lineHeight: 1.6,
});

export const details = style({
  maxWidth: 720,
  margin: "42px 0 0",
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

export const row = style({
  display: "grid",
  gridTemplateColumns: "minmax(120px, .35fr) minmax(0, 1fr)",
  gap: 28,
  margin: 0,
  padding: "24px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 560px)": {
      gridTemplateColumns: "1fr",
      gap: 7,
      padding: "20px 0",
    },
  },
});

export const label = style({
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 650,
});

export const value = style({
  minWidth: 0,
  margin: 0,
  overflowWrap: "anywhere",
  fontSize: "clamp(18px, 2.5vw, 22px)",
  fontWeight: 560,
});

export const affiliations = style({
  marginTop: 56,
});

export const sectionHeader = style({
  maxWidth: 620,
});

globalStyle(`${sectionHeader} h2`, {
  margin: "0 0 10px",
  fontSize: "clamp(28px, 4vw, 42px)",
  fontWeight: 540,
  letterSpacing: "-.03em",
});

globalStyle(`${sectionHeader} p:last-child`, {
  margin: "0 0 24px",
  color: vars.color.muted,
  fontSize: 16,
  lineHeight: 1.55,
});

export const emptyState = style({
  margin: 0,
  padding: "28px 0",
  color: vars.color.muted,
  borderTop: `1px solid ${vars.color.line}`,
});

export const accountSection = style({
  maxWidth: 720,
  margin: "56px 0",
  paddingTop: 28,
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

export const dangerSection = style({
  maxWidth: 720,
  margin: "56px 0",
  padding: "28px 0",
  borderTop: `1px solid ${vars.color.danger}`,
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${accountSection} h2, ${dangerSection} h2`, {
  margin: "0 0 10px",
  fontSize: 28,
  fontWeight: 560,
});

globalStyle(`${accountSection} p, ${dangerSection} > p`, {
  maxWidth: 620,
  margin: "0 0 20px",
  color: vars.color.muted,
  lineHeight: 1.6,
});

export const deleteForm = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 14,
});

export const confirmation = style({
  display: "flex",
  flexBasis: "100%",
  alignItems: "flex-start",
  gap: 10,
  marginBottom: 8,
  lineHeight: 1.5,
});

export const error = style({
  padding: 14,
  color: vars.color.danger,
  background: vars.color.dangerSoft,
  fontWeight: 650,
});

export const affiliationList = style({
  display: "grid",
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

export const affiliationItem = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  gap: 24,
  alignItems: "center",
  padding: "22px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 700px)": {
      gridTemplateColumns: "1fr",
      gap: 16,
    },
  },
});

globalStyle(`${affiliationItem} h3`, {
  margin: "0 0 6px",
  fontSize: 21,
  fontWeight: 560,
});

export const affiliationMeta = style({
  margin: "0 0 6px",
  color: vars.color.positive,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const affiliationLocation = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
});

export const affiliationActions = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: 10,
  "@media": {
    "screen and (max-width: 700px)": {
      justifyContent: "flex-start",
    },
  },
});

globalStyle(`${affiliationActions} svg`, {
  width: 15,
  height: 15,
});
