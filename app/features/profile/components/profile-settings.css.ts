import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const form = style({
  display: "grid",
  gap: 32,
  maxWidth: 720,
  margin: "42px 0 0",
});

export const avatarField = style({
  display: "grid",
  gap: 12,
});

export const avatarLabel = style({
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 650,
});

export const avatarRow = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 20,
});

export const avatarActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 10,
});

export const avatarHint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const avatarError = style({
  margin: 0,
  color: vars.color.danger,
  fontSize: 14,
  fontWeight: 650,
});

export const fileInput = style({
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  border: 0,
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
});

export const formActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
});

export const avatarSizes = styleVariants({
  md: {
    width: 56,
    height: 56,
    fontSize: 22,
  },
  lg: {
    width: 96,
    height: 96,
    fontSize: 38,
  },
});

export const avatar = style({
  display: "grid",
  flex: "0 0 auto",
  placeItems: "center",
  overflow: "hidden",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "50%",
  background: vars.color.white,
  fontWeight: 650,
  objectFit: "cover",
});

export const resetSection = style({
  maxWidth: 720,
  margin: "56px 0",
  paddingTop: 28,
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

globalStyle(`${resetSection} h2`, {
  margin: "0 0 10px",
  fontSize: 28,
  fontWeight: 560,
});

globalStyle(`${resetSection} > p`, {
  maxWidth: 620,
  margin: "0 0 20px",
  color: vars.color.muted,
  lineHeight: 1.6,
});

export const accountIdentity = style({
  display: "flex",
  alignItems: "center",
  gap: 14,
  margin: "0 0 20px",
  fontWeight: 600,
  overflowWrap: "anywhere",
});

export const profileIdentity = style({
  display: "flex",
  alignItems: "center",
  gap: 20,
  marginTop: 28,
});

export const preferences = style({
  maxWidth: 720,
  marginTop: 56,
  paddingTop: 28,
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

export const preferencesTitle = style({
  margin: "0 0 10px",
  fontSize: 28,
  fontWeight: 560,
});

export const preferencesIntro = style({
  margin: "0 0 20px",
  color: vars.color.muted,
  lineHeight: 1.6,
});

export const preferencesForm = style({
  display: "grid",
  gap: 20,
});

export const preference = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 12,
  cursor: "pointer",
});

export const preferenceInput = style({
  width: 20,
  height: 20,
  flex: "0 0 auto",
  margin: "2px 0 0",
  accentColor: vars.color.ink,
});

export const preferenceLabel = style({
  display: "block",
  fontWeight: 650,
});

export const preferenceHint = style({
  display: "block",
  marginTop: 4,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const preferencesLink = style({
  color: vars.color.ink,
  textDecoration: "underline",
});
