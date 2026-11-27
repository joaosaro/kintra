import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const card = style({
  position: "relative",
  display: "flex",
  gap: 14,
  padding: 16,
  background: vars.color.white,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 14,
  transition: "border-color 140ms ease, box-shadow 140ms ease",
  selectors: {
    "&:hover": {
      borderColor: vars.color.lineStrong,
    },
  },
});

export const cardSelected = style({
  borderColor: vars.color.accent,
  boxShadow: `0 0 0 1px ${vars.color.accent}`,
});

export const select = style({
  position: "absolute",
  inset: 0,
  zIndex: 0,
  border: 0,
  background: "transparent",
  fontSize: 0,
  cursor: "pointer",
  borderRadius: 14,
  selectors: {
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
  },
});

const thumbBase = {
  position: "relative",
  zIndex: 1,
  flex: "0 0 auto",
  display: "grid",
  width: 52,
  height: 52,
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 13,
} as const;

export const thumbLogo = style({
  ...thumbBase,
  border: `1px solid ${vars.color.line}`,
  background: vars.color.white,
});

globalStyle(`${thumbLogo} img`, {
  width: "100%",
  height: "100%",
  padding: 5,
  boxSizing: "border-box",
  objectFit: "contain",
});

export const thumbFallback = style(thumbBase);

export const body = style({
  position: "relative",
  zIndex: 1,
  minWidth: 0,
  flex: 1,
  pointerEvents: "none",
});

globalStyle(`${body} a, ${body} button`, {
  pointerEvents: "auto",
});

export const meta = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginBottom: 6,
  color: vars.color.muted,
  fontSize: 11.5,
});

export const typeBadge = style({
  flex: "0 0 auto",
  padding: "3px 8px",
  borderRadius: vars.radius.round,
  background: vars.color.soft,
  color: vars.color.ink,
  fontWeight: 700,
  fontSize: 11,
});

export const location = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${location} svg`, {
  width: 12,
  height: 12,
  flex: "0 0 12px",
});

export const title = style({
  margin: 0,
  fontSize: 15.5,
  lineHeight: 1.3,
  fontWeight: 750,
  color: vars.color.ink,
});

export const umbrella = style({
  margin: "2px 0 0",
  fontSize: 12,
  color: vars.color.muted,
});

export const umbrellaLink = style({
  color: "inherit",
  textDecoration: "underline",
  textUnderlineOffset: 2,
  selectors: {
    "&:hover": {
      color: vars.color.accent,
    },
  },
});

export const membersButton = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  padding: 0,
  border: 0,
  background: "transparent",
  color: vars.color.accent,
  fontFamily: "inherit",
  fontSize: 12.5,
  fontWeight: 700,
  cursor: "pointer",
  selectors: {
    '&[aria-pressed="true"]': {
      textDecoration: "underline",
    },
  },
});

globalStyle(`${membersButton} svg`, {
  width: 14,
  height: 14,
});

export const footer = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  marginTop: 11,
  flexWrap: "wrap",
});

export const tag = style({
  padding: "4px 10px",
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accent,
  fontSize: 11.5,
  fontWeight: 650,
});

export const profileLink = style({
  marginLeft: "auto",
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  color: vars.color.accent,
  fontSize: 12.5,
  fontWeight: 700,
});

globalStyle(`${profileLink} svg`, {
  width: 14,
  height: 14,
});

export const saveSlot = style({
  position: "relative",
  zIndex: 1,
  flex: "0 0 auto",
  alignSelf: "flex-start",
});

export const visuallyHidden = style({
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
