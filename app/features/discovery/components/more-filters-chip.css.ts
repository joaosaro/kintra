import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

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
  gridTemplateRows: "auto minmax(0, 1fr) auto",
  "@media": {
    "screen and (max-width: 620px)": {
      position: "fixed",
      top: "auto",
      left: 12,
      right: 12,
      bottom: "calc(12px + env(safe-area-inset-bottom))",
      gridTemplateRows: "auto minmax(0, 1fr) auto",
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

export const filtersPopoverTabs = style({
  gridTemplateRows: "auto minmax(0, 1fr)",
  minHeight: 0,
});

globalStyle(`${filtersPopoverTabs} > [role="tablist"]`, {
  paddingInline: 18,
});

export const filtersPopoverBody = style({
  minHeight: 0,
  padding: "18px 18px 24px",
  overflowY: "auto",
  overscrollBehavior: "contain",
  WebkitOverflowScrolling: "touch",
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
