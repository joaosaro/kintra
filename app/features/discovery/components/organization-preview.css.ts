import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";
const enter = keyframes({
  from: { opacity: 0, transform: "translateY(8px)" },
  to: { opacity: 1, transform: "translateY(0)" },
});
export const preview = style({
  position: "absolute",
  left: 24,
  bottom: 28,
  zIndex: zIndex.mapPopup,
  display: "grid",
  gridTemplateColumns: "minmax(180px, 240px) minmax(260px, 1fr)",
  gap: 18,
  width: "min(680px, calc(100% - 110px))",
  padding: 10,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: "rgba(255,253,250,.96)",
  boxShadow: vars.shadow.floating,
  animation: `${enter} 260ms ease both`,
  "@media": {
    "screen and (max-width: 720px)": {
      left: 16,
      right: 16,
      bottom: 16,
      width: "auto",
      maxHeight: "calc(100% - 118px)",
      overflowY: "auto",
      gridTemplateColumns: "1fr",
    },
  },
});
export const close = style({
  position: "absolute",
  top: 8,
  right: 8,
  zIndex: 1,
  display: "inline-flex",
  width: 32,
  height: 32,
  alignItems: "center",
  justifyContent: "center",
  padding: 0,
  border: `1px solid ${vars.color.line}`,
  borderRadius: "50%",
  background: "rgba(255,253,250,.96)",
  color: vars.color.ink,
  fontSize: 20,
  lineHeight: 1,
  cursor: "pointer",
  selectors: {
    "&:hover": { background: "#fff" },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 2,
    },
  },
});
export const media = style({
  display: "grid",
  minHeight: 210,
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 6,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
  "@media": { "screen and (max-width: 720px)": { minHeight: 140 } },
});
globalStyle(`${media} img`, {
  width: "100%",
  height: "100%",
  maxHeight: 210,
  padding: 18,
  boxSizing: "border-box",
  objectFit: "contain",
});
export const mediaFallback = style([
  media,
  {
    border: 0,
  },
]);
globalStyle(`${mediaFallback} > span`, {
  width: 76,
  height: 76,
  background: "rgba(255, 255, 255, 0.35)",
});
globalStyle(`${mediaFallback} svg`, {
  width: 40,
  height: 40,
});
export const copy = style({ minWidth: 0, padding: "8px 8px 8px 0" });
globalStyle(`${copy} h2`, { margin: "4px 0 8px", fontSize: 24 });
globalStyle(`${copy} > p`, { lineHeight: 1.5 });
export const category = style({ margin: 0, fontWeight: 700 });
export const meta = style({
  display: "flex",
  gap: 5,
  alignItems: "center",
  color: vars.color.muted,
});
globalStyle(`${meta} svg`, { width: 17 });
export const status = style({});
globalStyle(`${status} strong`, { color: vars.color.positive });
export const actions = style({
  display: "flex",
  gap: 10,
  "@media": { "screen and (max-width: 620px)": { flexDirection: "column" } },
});
globalStyle(`${actions} a, ${actions} button`, {
  display: "inline-flex",
  minHeight: 44,
  alignItems: "center",
  justifyContent: "center",
  gap: 7,
  padding: "0 16px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: "white",
  fontWeight: 700,
});
globalStyle(`${actions} svg`, { width: 18, height: 18 });
export const primary = style({ background: `${vars.color.ink} !important`, color: "white" });
