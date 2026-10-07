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
  background: vars.color.white,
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
  background: `color-mix(in srgb, ${vars.color.white} 35%, transparent)`,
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
globalStyle(`${status} strong`, { color: vars.color.accent });
export const actions = style({
  display: "flex",
  gap: 8,
  marginTop: 8,
  "@media": { "screen and (max-width: 620px)": { flexDirection: "column" } },
});
globalStyle(`${actions} svg`, { width: 16, height: 16 });

/** Compact card anchored to the selected map dot (see OrganizationMapPopup). */
export const popupCard = style({
  position: "relative",
  display: "grid",
  width: 280,
  maxWidth: "calc(100vw - 48px)",
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 14,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
  animation: `${enter} 200ms ease both`,
});
globalStyle(`${popupCard} ${media}`, {
  minHeight: 112,
  height: 112,
  border: 0,
  borderRadius: 0,
  borderBottom: `1px solid ${vars.color.line}`,
});
globalStyle(`${popupCard} ${media} img`, { maxHeight: 112 });
globalStyle(`${popupCard} ${copy}`, { padding: "10px 14px 14px" });
globalStyle(`${popupCard} ${copy} h2`, { fontSize: 16, margin: "2px 0 4px" });
globalStyle(`${popupCard} ${copy} > p`, { fontSize: 12.5, margin: "3px 0" });
globalStyle(`${popupCard} ${actions}`, { flexDirection: "row", marginTop: 10 });

/** Strips MapLibre's default popup chrome — the card draws its own. */
export const popupShell = style({ zIndex: zIndex.mapPopup });
globalStyle(`${popupShell} .maplibregl-popup-content`, {
  padding: 0,
  background: "transparent",
  boxShadow: "none",
  borderRadius: 0,
});
globalStyle(`${popupShell} .maplibregl-popup-tip`, { display: "none" });
