import { globalStyle, style } from "@vanilla-extract/css";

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
  display: "flex",
  flexDirection: "column",
  minWidth: 200,
  background: vars.color.white,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  boxShadow: "0 4px 16px rgba(0,0,0,.10)",
  overflow: "hidden",
});

export const popoverClosed = style({
  display: "none",
  selectors: {
    [`${filterChipWrap}:focus-within &`]: {
      display: "flex",
    },
  },
});

export const popoverSearch = style({
  display: "block",
  flex: "none",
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
  minHeight: 0,
  padding: "4px 0",
  maxHeight: "clamp(200px, 50vh, 400px)",
  overflowY: "auto",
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
    "&:hover": {
      background: vars.color.soft,
    },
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
    "&:hover": {
      color: vars.color.ink,
    },
  },
});

export const inlineTrigger = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  height: 32,
  maxWidth: "100%",
  padding: "0 10px",
  border: 0,
  borderRadius: vars.radius.round,
  background: "transparent",
  color: vars.color.muted,
  font: "inherit",
  fontSize: 13,
  fontWeight: 500,
  whiteSpace: "nowrap",
  cursor: "pointer",
  transition: "background 120ms ease, color 120ms ease",
  selectors: {
    "&:hover": {
      background: vars.color.soft,
      color: vars.color.ink,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 1,
    },
  },
});

globalStyle(`${inlineTrigger} svg`, {
  width: 16,
  height: 16,
  flex: "0 0 16px",
});

export const inlineTriggerLabel = style({
  overflow: "hidden",
  textOverflow: "ellipsis",
});

export const inlineTriggerSuffix = style({
  flex: "none",
});

export const inlineTriggerProminent = style({
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 600,
});

globalStyle(`${inlineTriggerProminent} svg`, {
  color: vars.color.accent,
});

// Long neighborhood names (parish unions) would otherwise crowd out the other
// options in the search bar; the full name is in the trigger's title.
globalStyle(`${inlineTriggerProminent} ${inlineTriggerLabel}`, {
  maxWidth: "calc(18ch - 10px)",
});

export const inlineTriggerActive = style({
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
  fontWeight: 650,
  selectors: {
    "&:hover": {
      background: vars.color.accentSoft,
      color: vars.color.accentStrong,
    },
  },
});
