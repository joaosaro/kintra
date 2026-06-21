import { globalStyle, style } from "@vanilla-extract/css";

import { zIndex } from "~/styles/z-index";

export const section = style({
  position: "relative",
  minWidth: 0,
  height: "100%",
  overflow: "hidden",
  background: "#e8ebe5",
  "@media": { "screen and (max-width: 900px)": { height: "calc(100svh - 70px)" } },
});
export const map = style({ position: "absolute", inset: 0 });
globalStyle(`${map}.maplibregl-map`, { width: "100%", height: "100%", background: "#e8ebe5" });
export const loading = style({
  position: "absolute",
  inset: 0,
  zIndex: zIndex.mapOverlay,
  display: "grid",
  placeItems: "center",
  background: "#e8ebe5",
});
export const error = style({
  position: "absolute",
  inset: 0,
  zIndex: zIndex.mapOverlay,
  display: "grid",
  placeItems: "center",
  margin: 0,
  padding: 24,
  background: "#e8ebe5",
  color: "#7f1d1d",
  fontWeight: 700,
  textAlign: "center",
});
