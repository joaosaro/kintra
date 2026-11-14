import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const card = style({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: 12,
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
  transition: "border-color 120ms ease, box-shadow 120ms ease",
  selectors: {
    "&:hover": {
      borderColor: vars.color.ink,
    },
    "&:has(a:focus-visible)": {
      outline: `2px solid ${vars.color.ink}`,
      outlineOffset: 2,
    },
  },
});

export const top = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 12,
});

export const body = style({
  minWidth: 0,
});

export const meta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  color: vars.color.muted,
  fontSize: 12,
});

export const stagePill = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 22,
  padding: "0 8px",
  borderRadius: vars.radius.round,
  background: vars.color.soft,
  color: vars.color.ink,
  fontSize: 11,
  fontWeight: vars.font.strong,
});

export const place = style({
  display: "inline-flex",
  minWidth: 0,
  alignItems: "center",
  gap: 4,
});

globalStyle(`${place} svg`, {
  width: 12,
  height: 12,
  flex: "0 0 12px",
});

export const title = style({
  margin: "8px 0 0",
  fontSize: 18,
  lineHeight: 1.25,
});

/** The title link stretches over the whole card, so the card is one target. */
export const link = style({
  color: "inherit",
  textDecoration: "none",
  outline: "none",
  selectors: {
    "&::after": {
      content: "",
      position: "absolute",
      inset: 0,
      borderRadius: 12,
    },
  },
});

export const summary = style({
  display: "-webkit-box",
  margin: "5px 0 0",
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const needs = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 6,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const needsLabel = style({
  color: vars.color.muted,
  fontSize: 12,
});

export const need = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  minHeight: 26,
  padding: "0 9px",
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
  fontSize: 12,
  fontWeight: vars.font.label,
});

globalStyle(`${need} svg`, {
  width: 13,
  height: 13,
});

export const needMore = style({
  color: vars.color.muted,
  fontSize: 12,
});

export const footer = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "6px 12px",
  marginTop: "auto",
  paddingTop: 12,
  borderTop: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  fontSize: 13,
});

export const joined = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  color: vars.color.ink,
  fontWeight: vars.font.label,
});

export const beFirst = style({
  color: vars.color.accentStrong,
  fontWeight: vars.font.label,
});

globalStyle(`${joined} svg`, {
  width: 16,
  height: 16,
  color: vars.color.accent,
});
