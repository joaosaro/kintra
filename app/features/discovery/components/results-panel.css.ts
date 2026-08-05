import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const panel = style({
  minWidth: 0,
  borderRight: `1px solid ${vars.color.line}`,
  background: "rgba(255,253,250,.94)",
  height: "100%",
  overflowY: "auto",
  "@media": {
    "screen and (max-width: 900px)": { height: "auto", overflowY: "visible" },
  },
});

export const intro = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 14,
  padding: "24px 28px 18px",
  "@media": {
    "screen and (max-width: 620px)": {
      gap: 10,
      padding: "18px 16px 14px",
    },
  },
});
globalStyle(`${intro} h1`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 24,
  lineHeight: 1.18,
  fontWeight: 750,
});
globalStyle(`${intro} p`, {
  margin: "8px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const introLink = style({
  flex: "0 0 auto",
  marginTop: 4,
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  textDecoration: "none",
  textUnderlineOffset: 3,
  selectors: {
    "&:hover": { textDecoration: "underline" },
  },
  "@media": {
    "screen and (max-width: 420px)": {
      marginTop: 3,
      fontSize: 12,
    },
  },
});

const pinPulse = keyframes({
  "0%, 100%": { opacity: 0.45, transform: "translateY(0) scale(0.88)" },
  "45%": { opacity: 1, transform: "translateY(-4px) scale(1)" },
});

const routeDraw = keyframes({
  "0%": { transform: "scaleX(0.18)" },
  "55%, 100%": { transform: "scaleX(1)" },
});

export const contributeCallout = style({
  display: "grid",
  gridTemplateColumns: "56px minmax(0, 1fr) auto",
  alignItems: "center",
  gap: 12,
  margin: "0 28px 20px",
  padding: "12px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: "#fff8e8",
  boxShadow: "0 10px 26px rgba(17, 24, 39, 0.06)",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "48px minmax(0, 1fr)",
      margin: "0 16px 14px",
      padding: "11px 12px",
    },
  },
});
globalStyle(`${contributeCallout} strong`, {
  display: "block",
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.25,
});
globalStyle(`${contributeCallout} p`, {
  margin: "3px 0 0",
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.35,
});

export const calloutMap = style({
  position: "relative",
  width: 48,
  height: 48,
  borderRadius: 8,
  background: "linear-gradient(135deg, rgba(62,124,56,.13), rgba(45,111,130,.12)), #fffdfa",
  overflow: "hidden",
});
globalStyle(`${calloutMap}::before`, {
  content: "''",
  position: "absolute",
  inset: 9,
  borderTop: `1px solid ${vars.color.lineStrong}`,
  borderBottom: `1px solid ${vars.color.line}`,
  transform: "rotate(-18deg)",
});

const calloutPin = {
  position: "absolute",
  zIndex: 1,
  width: 10,
  height: 10,
  borderRadius: vars.radius.round,
  background: vars.color.positive,
  boxShadow: "0 0 0 4px rgba(62,124,56,.12)",
  animation: `${pinPulse} 1800ms ease-in-out infinite`,
} as const;

export const calloutPinOne = style({
  ...calloutPin,
  top: 10,
  left: 10,
});

export const calloutPinTwo = style({
  ...calloutPin,
  right: 11,
  bottom: 12,
  animationDelay: "240ms",
  background: vars.color.info,
});

export const calloutPinThree = style({
  ...calloutPin,
  top: 12,
  right: 13,
  animationDelay: "480ms",
  background: vars.color.warning,
});

export const calloutRoute = style({
  position: "absolute",
  left: 14,
  right: 13,
  bottom: 18,
  height: 2,
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  opacity: 0.3,
  transformOrigin: "left center",
  animation: `${routeDraw} 1800ms ease-in-out infinite`,
});

export const calloutAction = style({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 34,
  padding: "0 14px",
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: vars.color.paper,
  fontSize: 13,
  fontWeight: 750,
  textDecoration: "none",
  whiteSpace: "nowrap",
  "@media": {
    "screen and (max-width: 620px)": {
      gridColumn: "1 / -1",
      width: "100%",
      boxSizing: "border-box",
    },
  },
});

export const search = style({
  padding: "0 28px 20px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 12px",
    },
  },
});

export const modeSwitch = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: 4,
  margin: "0 28px 14px",
  padding: 4,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.soft,
  "@media": {
    "screen and (max-width: 620px)": {
      margin: "0 16px 12px",
    },
  },
});

export const modeButton = style({
  minWidth: 0,
  minHeight: 36,
  padding: "0 8px",
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: vars.color.muted,
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 750,
  cursor: "pointer",
  whiteSpace: "nowrap",
});

export const modeButtonActive = style({
  background: vars.color.white,
  color: vars.color.ink,
  boxShadow: "0 1px 8px rgba(45, 38, 24, .08)",
});
globalStyle(`${search} input`, {
  width: "100%",
  minHeight: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  padding: "0 14px",
  boxSizing: "border-box",
});

export const filters = style({
  display: "flex",
  gap: 8,
  padding: "0 28px 20px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 16px",
      overflowX: "auto",
      overscrollBehaviorX: "contain",
      scrollbarWidth: "none",
      WebkitOverflowScrolling: "touch",
    },
  },
});
globalStyle(`${filters}::-webkit-scrollbar`, { display: "none" });

export const trustLine = style({
  display: "flex",
  alignItems: "center",
  gap: 6,
  margin: 0,
  padding: "14px 28px 0",
  color: vars.color.positive,
  fontSize: 12,
  fontWeight: 750,
  lineHeight: 1.3,
  selectors: {
    "&::before": {
      content: "'✓'",
      display: "grid",
      width: 18,
      height: 18,
      flex: "0 0 auto",
      placeItems: "center",
      borderRadius: vars.radius.round,
      background: vars.color.positiveSoft,
      color: vars.color.positive,
      fontSize: 11,
      fontWeight: 750,
    },
  },
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "12px 16px 0",
    },
  },
});

export const filterChipWrap = style({ position: "relative" });

export const filterChip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: "white",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  whiteSpace: "nowrap",
  color: vars.color.ink,
});

export const filterChipActive = style({
  borderColor: "currentColor",
});

export const popoverBackdrop = style({
  position: "fixed",
  inset: 0,
  zIndex: zIndex.popoverBackdrop,
  border: 0,
  background: "transparent",
});

export const popover = style({
  position: "absolute",
  top: "calc(100% + 6px)",
  left: 0,
  zIndex: zIndex.popover,
  minWidth: 200,
  background: "#fff",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  boxShadow: "0 4px 16px rgba(0,0,0,.10)",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 620px)": {
      position: "fixed",
      top: "auto",
      right: 12,
      bottom: "calc(84px + env(safe-area-inset-bottom))",
      left: 12,
      maxHeight: "min(60svh, 420px)",
      borderRadius: 18,
      boxShadow: "0 18px 48px rgba(17,24,39,.22)",
    },
  },
});

export const filtersPopover = style({
  width: "min(720px, calc(100vw - 56px))",
  minWidth: 320,
  maxHeight: "min(78vh, 760px)",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 620px)": {
      width: "auto",
      minWidth: 0,
      maxHeight: "min(60svh, 420px)",
    },
  },
});

export const portaledPopover = style({
  position: "fixed",
  display: "grid",
  gridTemplateRows: "auto auto minmax(0, 1fr) auto",
  "@media": {
    "screen and (max-width: 620px)": {
      position: "fixed",
      top: "auto",
      left: 12,
      right: 12,
      bottom: "calc(84px + env(safe-area-inset-bottom))",
      gridTemplateRows: "auto auto minmax(0, 1fr) auto",
    },
  },
});

export const filtersPopoverHeader = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 16,
  padding: "18px 18px 14px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: vars.color.white,
});

globalStyle(`${filtersPopoverHeader} strong`, {
  display: "block",
  color: vars.color.ink,
  fontSize: 15,
  lineHeight: 1.3,
});

globalStyle(`${filtersPopoverHeader} p`, {
  margin: "4px 0 0",
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.45,
});

export const filtersPopoverBody = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  alignContent: "start",
  gap: 16,
  padding: "18px 18px 24px",
  overflowY: "auto",
  overscrollBehavior: "contain",
  WebkitOverflowScrolling: "touch",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const filtersPopoverNav = style({
  position: "sticky",
  top: 0,
  zIndex: 1,
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  padding: "12px 18px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: vars.color.white,
});

export const filterNavButton = style({
  minHeight: 30,
  padding: "0 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.soft,
  color: vars.color.ink,
  font: "inherit",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
  whiteSpace: "nowrap",
});

export const filtersPopoverFooter = style({
  position: "sticky",
  bottom: 0,
  zIndex: 1,
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  padding: 18,
  borderTop: `1px solid ${vars.color.line}`,
  background: vars.color.white,
});

export const filterSection = style({
  display: "grid",
  gap: 10,
  scrollMarginTop: 132,
});

globalStyle(`${filterSection} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 13,
  lineHeight: 1.35,
});

export const filterOptionGrid = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const filterOptionButton = style({
  minHeight: 34,
  padding: "7px 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontSize: 13,
  lineHeight: 1.25,
  cursor: "pointer",
});

export const filterOptionButtonActive = style({
  borderColor: vars.color.ink,
  background: vars.color.soft,
  boxShadow: "0 1px 8px rgba(45, 38, 24, .08)",
});

export const filterResetButton = style({
  flex: "0 0 auto",
  minHeight: 32,
  padding: "0 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
});

export const filterDoneButton = style({
  flex: "0 0 auto",
  minHeight: 36,
  padding: "0 16px",
  border: 0,
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: vars.color.paper,
  font: "inherit",
  fontSize: 13,
  fontWeight: 800,
  cursor: "pointer",
});

export const popoverSearch = style({
  display: "block",
  width: "100%",
  padding: "10px 14px",
  border: 0,
  borderBottom: `1px solid ${vars.color.line}`,
  background: "transparent",
  font: "inherit",
  fontSize: 13,
  color: vars.color.ink,
  outline: "none",
  boxSizing: "border-box",
});

export const popoverList = style({
  padding: "4px 0",
  maxHeight: "clamp(200px, 50vh, 400px)",
  overflowY: "auto",
  "@media": {
    "screen and (max-width: 620px)": {
      maxHeight: "calc(min(60svh, 420px) - 44px)",
    },
  },
});

export const popoverOption = style({
  display: "block",
  width: "100%",
  padding: "9px 16px",
  border: 0,
  background: "transparent",
  textAlign: "left",
  font: "inherit",
  fontSize: 14,
  cursor: "pointer",
  color: vars.color.ink,
  selectors: {
    "&:hover": { background: "#f5f5f3" },
  },
});

export const popoverOptionRegion = style({
  fontWeight: 700,
});

export const popoverOptionCity = style({
  paddingLeft: 22,
  fontWeight: 650,
});

export const popoverOptionNeighborhood = style({
  paddingLeft: 34,
  fontSize: 13,
  color: vars.color.muted,
  selectors: {
    "&:hover": { color: vars.color.ink },
  },
});

export const meta = style({
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: 12,
  padding: "22px 28px 12px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "20px 16px 12px",
    },
  },
});
globalStyle(`${meta} span`, {
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.3,
  textAlign: "right",
});

export const list = style({
  padding: "0 28px",
  "@media": {
    "screen and (max-width: 620px)": { padding: "0 16px" },
  },
});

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

export const umbrellaRow = style([
  row,
  {
    gridTemplateColumns: "auto minmax(0,1fr)",
    background: "rgba(45,111,130,.055)",
    selectors: {
      "&::before": {
        content: "",
        position: "absolute",
        inset: "12px auto 12px 0",
        width: 3,
        borderRadius: vars.radius.round,
        background: vars.color.info,
      },
    },
    "@media": {
      "screen and (max-width: 620px)": {
        gridTemplateColumns: "44px minmax(0,1fr)",
      },
    },
  },
]);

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

export const umbrellaContext = style({
  margin: "3px 0 0",
  color: vars.color.info,
  fontSize: 12,
  fontWeight: 700,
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

export const umbrellaDescription = style({
  display: "-webkit-box",
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const umbrellaChildren = style({
  display: "grid",
  gap: 6,
  marginTop: 12,
});

globalStyle(`${umbrellaChildren} button`, {
  display: "flex",
  minWidth: 0,
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
  padding: "8px 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: "rgba(255,255,255,.78)",
  color: vars.color.ink,
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
  pointerEvents: "auto",
});

globalStyle(`${umbrellaChildren} span`, {
  minWidth: 0,
  overflow: "hidden",
  fontSize: 13,
  fontWeight: 750,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${umbrellaChildren} small`, {
  flex: "0 1 auto",
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 12,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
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

export const save = style({
  position: "relative",
  zIndex: 1,
  alignSelf: "center",
  border: 0,
  background: "transparent",
  cursor: "pointer",
  padding: 0,
});
globalStyle(`${save} svg`, { width: 18 });

export const saveActive = style({});
globalStyle(`${saveActive} svg`, { fill: "currentColor" });

export const empty = style({
  padding: "48px 28px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 10,
  textAlign: "center",
  color: vars.color.muted,
});
globalStyle(`${empty} svg`, { width: 28, opacity: 0.4, marginBottom: 4 });
globalStyle(`${empty} p`, { margin: 0, lineHeight: 1.5 });

export const emptyAction = style({
  marginTop: 12,
  display: "inline-block",
  padding: "10px 22px",
  background: vars.color.ink,
  color: vars.color.paper,
  borderRadius: vars.radius.round,
  textDecoration: "none",
  fontSize: 14,
  fontWeight: 600,
});
