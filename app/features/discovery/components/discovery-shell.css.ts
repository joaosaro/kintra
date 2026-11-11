import { globalStyle, style } from "@vanilla-extract/css";

import * as siteFooterStyles from "~/components/site-footer/site-footer.css";
import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const page = style({
  height: "100svh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": {
      height: "auto",
      minHeight: "100svh",
      overflow: "visible",
    },
  },
});

export const shell = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(420px,45vw) minmax(0,1fr)",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "1fr",
      flex: "none",
      overflow: "visible",
    },
  },
});

/**
 * Landing variants (home route): the page is exactly one viewport — header,
 * hero, then list + map filling whatever height is left, so the map always ends
 * at the bottom of the window (pure CSS). The list scrolls inside its column.
 */
export const pageLanding = style({
  height: ["100svh", "100dvh"],
  "@media": {
    "screen and (max-width: 900px)": {
      height: "auto",
    },
  },
});

export const shellLanding = style({
  gridTemplateColumns: "minmax(340px, 34%) minmax(0, 1fr)",
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

/**
 * Collapsible hero slot: animates the hero's height to zero (grid-rows 1fr →
 * 0fr) so the list + map grow up to the header. Desktop only — on mobile the
 * page scrolls naturally.
 */
export const heroSlot = style({
  display: "grid",
  // minmax(0, …) so the hero never grows past the viewport to fit its content
  // (e.g. the one-line filter row in the search bar).
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateRows: "1fr",
  flex: "none",
  transition: "grid-template-rows 260ms ease",
});

export const heroSlotCollapsed = style({
  gridTemplateRows: "0fr",
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateRows: "1fr",
    },
  },
});

export const heroSlotInner = style({
  minHeight: 0,
  // Clip only while collapsed — when open, the filter dropdowns must be able to
  // overflow the hero onto the list and map below.
  selectors: {
    [`${heroSlotCollapsed} > &`]: {
      overflow: "hidden",
    },
  },
});

// The site footer follows the list on mobile; keep its last row clear of the
// floating "Map" button pinned to the bottom of the viewport.
globalStyle(`body:has(${page}) ${siteFooterStyles.footer}`, {
  "@media": {
    "screen and (max-width: 900px)": {
      paddingBottom: "calc(72px + env(safe-area-inset-bottom))",
    },
  },
});

export const paneWrapper = style({
  display: "contents",
});

const mobile = "screen and (max-width: 900px)";

/** Floating "Map" button, pinned to the bottom of the viewport on mobile. */
export const mapFab = style({
  display: "none",
  "@media": {
    [mobile]: {
      position: "fixed",
      bottom: "calc(20px + env(safe-area-inset-bottom))",
      left: "50%",
      zIndex: zIndex.fab,
      display: "block",
      transform: "translateX(-50%)",
      filter: "drop-shadow(0 6px 16px rgba(24, 24, 24, 0.22))",
    },
  },
  selectors: {
    "&[hidden]": {
      display: "none",
    },
  },
});

export const mapBackdrop = style({
  display: "none",
  "@media": {
    [mobile]: {
      position: "fixed",
      inset: 0,
      zIndex: zIndex.mapSheet,
      display: "block",
      background: "rgba(24, 24, 24, 0.4)",
      opacity: 0,
      pointerEvents: "none",
      transition: "opacity 240ms ease",
    },
  },
});

export const mapBackdropOpen = style({
  "@media": {
    [mobile]: {
      opacity: 1,
      pointerEvents: "auto",
    },
  },
});

/**
 * Desktop: `display: contents` keeps the map in its grid column. Mobile: a
 * bottom sheet parked off-screen until opened. The map keeps a fixed size while
 * the sheet slides, so MapLibre never needs a resize.
 */
export const mapSheet = style({
  display: "contents",
  "@media": {
    [mobile]: {
      position: "fixed",
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: zIndex.mapSheet,
      display: "flex",
      flexDirection: "column",
      height: "calc(100svh - 56px)",
      overflow: "hidden",
      borderRadius: "18px 18px 0 0",
      background: vars.color.white,
      boxShadow: "0 -8px 28px rgba(24, 24, 24, 0.18)",
      transform: "translateY(100%)",
      visibility: "hidden",
      transition: "transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s linear 280ms",
    },
  },
});

export const mapSheetOpen = style({
  "@media": {
    [mobile]: {
      transform: "translateY(0)",
      visibility: "visible",
      transition: "transform 280ms cubic-bezier(0.2, 0.8, 0.2, 1)",
    },
  },
});

export const mapSheetHeader = style({
  display: "none",
  "@media": {
    [mobile]: {
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flex: "none",
      height: 44,
      touchAction: "none",
      cursor: "grab",
    },
  },
});

export const mapSheetGrabber = style({
  width: 40,
  height: 5,
  borderRadius: 999,
  background: vars.color.line,
});

export const mapSheetClose = style({
  position: "absolute",
  top: 4,
  right: 10,
  display: "grid",
  placeItems: "center",
  width: 36,
  height: 36,
  border: 0,
  borderRadius: 999,
  background: vars.color.soft,
  color: vars.color.ink,
  cursor: "pointer",
  selectors: {
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
  },
});

globalStyle(`${mapSheetClose} svg`, {
  width: 18,
  height: 18,
});

export const mapSheetBody = style({
  display: "contents",
  "@media": {
    [mobile]: {
      position: "relative",
      display: "block",
      flex: 1,
      minHeight: 0,
    },
  },
});

globalStyle(`${mapSheetBody} > section`, {
  "@media": {
    [mobile]: {
      position: "absolute",
      inset: 0,
      height: "auto",
    },
  },
});

// Curtain pull: a zero-height rail on the seam between the hero and the
// list + map, with the tab centred on it so it overlaps both. Desktop only; on
// mobile the page scrolls naturally.
export const expandRail = style({
  position: "relative",
  flex: "none",
  height: 0,
  zIndex: zIndex.expandHandle,
  "@media": {
    "screen and (max-width: 900px)": {
      display: "none",
    },
  },
});

// Hero collapsed: the tab sits against the header, so it has to clear it.
export const expandRailCollapsed = style({
  zIndex: zIndex.expandHandleCollapsed,
});

export const expandTab = style({
  position: "absolute",
  top: 0,
  left: "50%",
  transform: "translate(-50%, -50%)",
  display: "inline-flex",
  alignItems: "center",
  gap: 10,
  height: 40,
  padding: "0 16px 0 5px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 999,
  background: vars.color.white,
  boxShadow: "0 8px 24px rgba(24, 24, 24, 0.16), 0 1px 2px rgba(24, 24, 24, 0.08)",
  color: vars.color.ink,
  font: "inherit",
  fontSize: 13,
  fontWeight: 700,
  whiteSpace: "nowrap",
  cursor: "pointer",
  transition: "box-shadow 160ms ease, transform 160ms ease",
  selectors: {
    "&:hover": {
      transform: "translate(-50%, calc(-50% - 1px))",
      boxShadow: "0 12px 28px rgba(24, 24, 24, 0.2), 0 1px 2px rgba(24, 24, 24, 0.08)",
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 3,
    },
  },
});

export const expandBadge = style({
  display: "grid",
  placeItems: "center",
  width: 30,
  height: 30,
  borderRadius: "50%",
  background: vars.color.accent,
  color: vars.color.white,
  transition: "background 160ms ease",
  selectors: {
    [`${expandTab}:hover &`]: {
      background: vars.color.accentStrong,
    },
  },
});

globalStyle(`${expandBadge} svg`, {
  width: 16,
  height: 16,
  transition: "transform 240ms ease",
});

// Points up while the hero is open (pull it away), down once it is collapsed.
export const expandBadgeUp = style({});

globalStyle(`${expandBadgeUp} svg`, {
  transform: "rotate(180deg)",
});
