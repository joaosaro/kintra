import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const section = style({
  position: "relative",
  minWidth: 0,
  height: "100%",
  overflow: "hidden",
  background: vars.color.soft,
  "@media": {
    "screen and (max-width: 900px)": {
      height: "calc(100svh - 70px)",
    },
  },
});

export const map = style({
  position: "absolute",
  inset: 0,
});

globalStyle(`${map}.maplibregl-map`, {
  width: "100%",
  height: "100%",
  background: vars.color.soft,
});

export const loading = style({
  position: "absolute",
  inset: 0,
  zIndex: zIndex.mapOverlay,
  display: "grid",
  placeItems: "center",
  background: vars.color.soft,
});

export const error = style({
  position: "absolute",
  inset: 0,
  zIndex: zIndex.mapOverlay,
  display: "grid",
  placeItems: "center",
  margin: 0,
  padding: 24,
  background: vars.color.soft,
  color: vars.color.danger,
  fontWeight: 700,
  textAlign: "center",
});

export const controls = style({
  position: "absolute",
  top: 16,
  right: 16,
  zIndex: zIndex.mapOverlay,
  display: "flex",
  flexDirection: "column",
  gap: 8,
});

export const controlBox = style({
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
  boxShadow: "0 4px 14px rgba(24, 24, 24, 0.1)",
});

export const zoomButton = style({
  display: "grid",
  placeItems: "center",
  width: 38,
  height: 38,
  border: 0,
  background: "transparent",
  color: vars.color.ink,
  cursor: "pointer",
  transition: "background 120ms ease, color 120ms ease",
  selectors: {
    "&:hover": {
      background: vars.color.soft,
      color: vars.color.accent,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: -2,
    },
  },
});

globalStyle(`${zoomButton} svg`, {
  width: 18,
  height: 18,
});

export const zoomDivider = style({
  height: 1,
  margin: "0 8px",
  background: vars.color.line,
});

// Shown while the map is narrowed to one umbrella's spaces.
export const groupFocus = style({
  position: "absolute",
  top: 16,
  left: 16,
  zIndex: zIndex.mapOverlay,
  display: "flex",
  alignItems: "center",
  gap: 10,
  maxWidth: "calc(100% - 88px)",
  padding: "6px 6px 6px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  boxShadow: "0 4px 14px rgba(24, 24, 24, 0.1)",
  fontSize: 13,
});

export const groupFocusName = style({
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.ink,
  fontWeight: 750,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const groupFocusClear = style({
  display: "inline-flex",
  flex: "0 0 auto",
  alignItems: "center",
  gap: 4,
  padding: "5px 10px",
  border: 0,
  borderRadius: vars.radius.round,
  background: vars.color.soft,
  color: vars.color.ink,
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
  selectors: {
    "&:hover": {
      color: vars.color.accent,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
  },
});

globalStyle(`${groupFocusClear} svg`, {
  width: 14,
  height: 14,
});
