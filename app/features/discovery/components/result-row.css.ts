import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const row = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "auto minmax(0,1fr) auto",
  gap: 16,
  padding: "16px 10px",
  margin: "0 -10px",
  borderBottom: `1px solid ${vars.color.line}`,
  transition: "background 140ms ease",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "56px minmax(0,1fr) 28px",
      gap: 12,
      padding: "15px 8px",
      margin: "0 -8px",
    },
  },
});

export const rowSelected = style({
  background: vars.color.accentSoft,
  selectors: {
    "&::before": {
      content: "",
      position: "absolute",
      inset: "12px auto 12px 0",
      width: 3,
      borderRadius: vars.radius.round,
      background: vars.color.accent,
    },
  },
});

const rowVisual = {
  position: "relative",
  zIndex: 1,
  display: "grid",
  width: 72,
  height: 72,
  alignSelf: "start",
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 8,
} as const;

export const rowLogo = style({
  ...rowVisual,
  border: `1px solid ${vars.color.line}`,
  background: vars.color.white,
  "@media": { "screen and (max-width: 620px)": { width: 56, height: 56 } },
});

globalStyle(`${rowLogo} img`, {
  width: "100%",
  height: "100%",
  padding: 5,
  boxSizing: "border-box",
  objectFit: "contain",
});

export const rowFallback = style({
  ...rowVisual,
  "@media": { "screen and (max-width: 620px)": { width: 56, height: 56 } },
});

globalStyle(`${rowFallback} > span`, {
  background: "transparent",
});

export const select = style({
  position: "absolute",
  inset: 0,
  zIndex: 0,
  border: 0,
  background: "transparent",
  fontSize: 0,
  cursor: "pointer",
  selectors: {
    "&:hover": { background: `color-mix(in srgb, ${vars.color.accent} 4.5%, transparent)` },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: -3,
    },
  },
});

export const copy = style({
  position: "relative",
  zIndex: 1,
  minWidth: 0,
  pointerEvents: "none",
});

globalStyle(`${copy} a`, { pointerEvents: "auto" });
globalStyle(`${copy} p`, { margin: "4px 0 0", lineHeight: 1.4 });

export const heading = style({
  minWidth: 0,
});

globalStyle(`${heading} h2`, {
  margin: 0,
  fontSize: 17,
  lineHeight: 1.3,
  fontWeight: 750,
});

export const category = style({ fontSize: 14, fontWeight: 500 });

export const badges = style({
  display: "flex",
  minWidth: 0,
  alignItems: "center",
  gap: 8,
  marginBottom: 5,
  color: vars.color.muted,
  fontSize: 11,
});

export const typeBadge = style({
  flex: "0 0 auto",
  padding: "3px 7px",
  borderRadius: vars.radius.round,
  background: vars.color.soft,
  color: vars.color.ink,
  fontWeight: 750,
});

export const locationLine = style({
  display: "flex",
  minWidth: 0,
  alignItems: "center",
  gap: 3,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${locationLine} svg`, { width: 12, height: 12, flex: "0 0 12px" });

export const description = style({
  display: "-webkit-box",
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.4,
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const activitySignal = style({
  display: "flex",
  alignItems: "center",
  gap: 6,
  color: vars.color.accent,
  fontSize: 11,
  fontWeight: 700,
});

globalStyle(`${activitySignal} > span:first-child`, {
  width: 6,
  height: 6,
  flex: "0 0 6px",
  borderRadius: "50%",
  background: vars.color.accent,
});

globalStyle(`${activitySignal} > span:last-child`, {
  marginLeft: 3,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const categoryLine = style({
  display: "flex",
  minWidth: 0,
  alignItems: "baseline",
  gap: 8,
});

export const neighborhood = style({
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 14,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  selectors: {
    "&::after": {
      content: "''",
      display: "inline-block",
      width: 3,
      height: 3,
      margin: "0 0 3px 8px",
      borderRadius: "50%",
      background: vars.color.muted,
      opacity: 0.65,
    },
  },
});

export const rowActions = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 14,
  marginTop: 9,
  "@media": {
    "screen and (max-width: 380px)": {
      alignItems: "flex-start",
      flexDirection: "column",
      gap: 8,
    },
  },
});

export const mapAction = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  color: vars.color.accent,
  fontSize: 12,
  fontWeight: 700,
});

globalStyle(`${mapAction} svg`, { width: 14, height: 14 });

export const mapActionButton = style([
  mapAction,
  {
    border: 0,
    background: "transparent",
    padding: 0,
    fontFamily: "inherit",
    cursor: "pointer",
    pointerEvents: "auto",
  },
]);

export const profileLink = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 4,
  color: vars.color.ink,
  fontSize: 13,
  fontWeight: 750,
  textUnderlineOffset: 3,
});

globalStyle(`${profileLink} svg`, { width: 14, height: 14 });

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
