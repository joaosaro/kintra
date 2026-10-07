import { style } from "@vanilla-extract/css";

export const page = style({
  height: "100svh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": { height: "auto", minHeight: "100svh", overflow: "visible" },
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
    "screen and (max-width: 900px)": { height: "auto" },
  },
});

export const shellLanding = style({
  gridTemplateColumns: "minmax(340px, 34%) minmax(0, 1fr)",
  "@media": {
    "screen and (max-width: 900px)": { gridTemplateColumns: "1fr" },
  },
});

/**
 * Collapsible hero slot: animates the hero's height to zero (grid-rows 1fr →
 * 0fr) so the list + map grow up to the header. Desktop only — on mobile the
 * page scrolls naturally.
 */
export const heroSlot = style({
  display: "grid",
  gridTemplateRows: "1fr",
  flex: "none",
  transition: "grid-template-rows 260ms ease",
});

export const heroSlotCollapsed = style({
  gridTemplateRows: "0fr",
  "@media": {
    "screen and (max-width: 900px)": { gridTemplateRows: "1fr" },
  },
});

export const heroSlotInner = style({
  minHeight: 0,
  // Clip only while collapsed — when open, the filter dropdowns must be able to
  // overflow the hero onto the list and map below.
  selectors: {
    [`${heroSlotCollapsed} > &`]: { overflow: "hidden" },
  },
});

export const paneWrapper = style({
  display: "contents",
});
export const mobileHidden = style({
  "@media": {
    "screen and (max-width: 900px)": { display: "none" },
  },
});
export const toggleButton = style({
  display: "none",
  "@media": {
    "screen and (max-width: 900px)": {
      display: "block",
    },
  },
});

export const toggleButtonHidden = style({
  "@media": {
    "screen and (max-width: 900px)": {
      display: "none",
    },
  },
});

export const mapBackButton = style({
  display: "none",
  "@media": {
    "screen and (max-width: 900px)": {
      position: "fixed",
      top: 84,
      left: 14,
      zIndex: 20,
      display: "block",
    },
  },
});
