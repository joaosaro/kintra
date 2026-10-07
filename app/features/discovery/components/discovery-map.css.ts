import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const section = style({
  position: "relative",
  minWidth: 0,
  height: "100%",
  overflow: "hidden",
  background: vars.color.soft,
  "@media": { "screen and (max-width: 900px)": { height: "calc(100svh - 70px)" } },
});
export const map = style({ position: "absolute", inset: 0 });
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
    "&:hover": { background: vars.color.soft, color: vars.color.accent },
    "&:focus-visible": { outline: `2px solid ${vars.color.accent}`, outlineOffset: -2 },
  },
});
globalStyle(`${zoomButton} svg`, { width: 18, height: 18 });

export const zoomDivider = style({
  height: 1,
  margin: "0 8px",
  background: vars.color.line,
});

// Expanding is a desktop affordance; on mobile the page scrolls naturally.
export const expandButton = style({
  // Declared after zoomButton so its white surface wins over the transparent one.
  background: vars.color.white,
  selectors: {
    "&:hover": { background: vars.color.soft },
  },
  "@media": {
    "screen and (max-width: 900px)": { display: "none" },
  },
});
