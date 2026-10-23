import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: `radial-gradient(circle at top left, ${vars.color.accentSoft}, transparent 30%), linear-gradient(180deg, ${vars.color.soft} 0%, ${vars.color.paper} 100%)`,
});

export const main = style({
  width: "min(100% - 32px, 840px)",
  margin: "0 auto",
  padding: "clamp(48px, 8vw, 96px) 0 100px",
});

export const card = style({
  display: "grid",
  gridTemplateColumns: "128px minmax(0, 1fr)",
  gap: 22,
  alignItems: "start",
  padding: "clamp(20px, 4vw, 28px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 74%, transparent)`,
  boxShadow: "0 16px 34px rgba(24, 24, 24, 0.07)",
  "@media": {
    "(max-width: 560px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const photo = style({
  display: "grid",
  width: 128,
  height: 128,
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 8,
  border: `1px solid ${vars.color.lineStrong}`,
  background: vars.color.ink,
  color: vars.color.white,
  fontSize: 40,
  fontWeight: 650,
  boxShadow: "0 12px 28px rgba(24, 24, 24, 0.14)",
});

globalStyle(`${photo} img`, {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
  objectPosition: "50% 32%",
});

export const bio = style({
  display: "grid",
  gap: 14,
  minWidth: 0,
});

export const name = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(28px, 4vw, 36px)",
  fontWeight: 650,
  letterSpacing: 0,
  lineHeight: 1.1,
  overflowWrap: "anywhere",
});

export const role = style({
  margin: "6px 0 0",
  color: vars.color.info,
  fontSize: 14,
  fontWeight: vars.font.strong,
  lineHeight: 1.35,
});

export const ownProfile = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  alignItems: "center",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const connections = style({
  display: "grid",
  gap: 10,
  marginTop: 4,
});

globalStyle(`${connections} h2`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 15,
  fontWeight: 750,
  lineHeight: 1.2,
});

globalStyle(`${connections} p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.55,
});

export const note = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.6,
});
