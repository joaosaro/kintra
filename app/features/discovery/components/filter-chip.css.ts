import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const filterChipWrap = style({
  position: "relative",
  minWidth: 0,
  maxWidth: "100%",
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
      bottom: "calc(12px + env(safe-area-inset-bottom))",
      left: 12,
      maxHeight: "min(60svh, 420px)",
      borderRadius: 18,
      boxShadow: "0 18px 48px rgba(17,24,39,.22)",
    },
  },
});

export const popoverClosed = style({
  display: "none",
  selectors: {
    [`${filterChipWrap}:focus-within &`]: {
      display: "block",
    },
  },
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
