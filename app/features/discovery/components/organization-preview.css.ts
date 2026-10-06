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
  gridTemplateColumns: "150px minmax(0, 1fr)",
  gap: 14,
  width: "min(520px, calc(100% - 110px))",
  padding: 8,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.white} 96%, transparent)`,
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
      gap: 10,
    },
  },
});
export const closeSlot = style({
  position: "absolute",
  top: 8,
  right: 8,
  zIndex: 1,
});
export const media = style({
  display: "grid",
  minHeight: 150,
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 6,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
  "@media": { "screen and (max-width: 720px)": { minHeight: 110 } },
});
globalStyle(`${media} img`, {
  width: "100%",
  height: "100%",
  maxHeight: 150,
  padding: 14,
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
  width: 64,
  height: 64,
  background: "rgba(255, 255, 255, 0.35)",
});
globalStyle(`${mediaFallback} svg`, {
  width: 34,
  height: 34,
});
export const copy = style({ minWidth: 0, padding: "6px 34px 6px 0" });
globalStyle(`${copy} h2`, { margin: "3px 0 5px", fontSize: 20, lineHeight: 1.15 });
globalStyle(`${copy} > p`, { margin: "5px 0", fontSize: 13, lineHeight: 1.4 });
export const category = style({ margin: "0 !important", fontWeight: 700 });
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
  gap: 8,
  marginTop: 8,
  "@media": { "screen and (max-width: 620px)": { flexDirection: "column" } },
});
globalStyle(`${actions} svg`, { width: 16, height: 16 });
