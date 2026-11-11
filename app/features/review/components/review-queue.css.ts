import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 1040px)",
  margin: "0 auto",
  padding: "clamp(48px,7vw,90px) 0 90px",
});

export const header = style({
  display: "flex",
  alignItems: "end",
  justifyContent: "space-between",
  gap: 30,
  paddingBottom: 36,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const eyebrow = style({
  margin: "0 0 12px",
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

globalStyle(`${header} h1`, {
  margin: 0,
  fontSize: "clamp(40px,7vw,72px)",
  fontWeight: 520,
  letterSpacing: "-.05em",
  lineHeight: 1,
});

export const empty = style({
  padding: "64px 0",
  color: vars.color.muted,
  fontSize: 18,
});

export const list = style({
  display: "grid",
  gap: 0,
});

export const card = style({
  padding: "36px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 24,
});

export const cardHeader = style({
  display: "flex",
  alignItems: "start",
  justifyContent: "space-between",
  gap: 20,
  "@media": {
    "screen and (max-width: 620px)": {
      flexDirection: "column",
    },
  },
});

export const cardTitle = style({
  margin: 0,
  fontSize: 22,
  fontWeight: 650,
});

export const cardMeta = style({
  display: "flex",
  flexWrap: "wrap",
  gap: "4px 14px",
  marginTop: 6,
  color: vars.color.muted,
  fontSize: 13,
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  flexShrink: 0,
});

export const slug = style({
  fontFamily: "monospace",
  fontSize: 12,
  color: vars.color.muted,
});

export const fields = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))",
  gap: 0,
});

export const field = style({
  display: "grid",
  gridTemplateColumns: "minmax(130px, .4fr) minmax(0,1fr)",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
      gap: 4,
    },
  },
  gap: 12,
  padding: "12px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  fontSize: 14,
});

globalStyle(`${field} dt`, {
  color: vars.color.muted,
  fontWeight: 650,
});
globalStyle(`${field} dd`, {
  margin: 0,
  overflowWrap: "anywhere",
  lineHeight: 1.5,
});

export const photos = style({
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
});

export const photo = style({
  width: 180,
  height: 130,
  objectFit: "cover",
  borderRadius: 8,
  border: `1px solid ${vars.color.line}`,
});
