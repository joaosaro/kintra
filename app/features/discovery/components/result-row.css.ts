import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const row = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "auto minmax(0,1fr) auto",
  gap: 18,
  padding: "20px 10px",
  margin: "0 -10px",
  borderBottom: `1px solid ${vars.color.line}`,
  transition: "background 140ms ease",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "44px minmax(0,1fr) 28px",
      gap: 12,
      padding: "18px 8px",
      margin: "0 -8px",
    },
  },
});

export const rowSelected = style({
  background: vars.color.positiveSoft,
  selectors: {
    "&::before": {
      content: "",
      position: "absolute",
      inset: "12px auto 12px 0",
      width: 3,
      borderRadius: vars.radius.round,
      background: vars.color.positive,
    },
  },
});

const rowVisual = {
  position: "relative",
  zIndex: 1,
  display: "grid",
  width: 56,
  height: 56,
  alignSelf: "start",
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 10,
} as const;

export const rowLogo = style({
  ...rowVisual,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
  "@media": { "screen and (max-width: 620px)": { width: 44, height: 44 } },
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
  "@media": { "screen and (max-width: 620px)": { width: 44, height: 44 } },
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
    "&:hover": { background: "rgba(62, 124, 56, 0.045)" },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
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
  fontSize: 16,
  lineHeight: 1.3,
  fontWeight: 750,
});

export const category = style({ fontSize: 14, fontWeight: 500 });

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
  marginTop: 12,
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
  color: vars.color.positive,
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
