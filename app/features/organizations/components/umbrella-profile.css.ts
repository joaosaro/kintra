import { globalStyle, style } from "@vanilla-extract/css";

import * as siteFooterStyles from "~/components/site-footer/site-footer.css";
import { vars } from "~/styles/theme.css";

const mobile = "screen and (max-width: 900px)";

/**
 * Desktop: header, introduction, then the list and map fill the rest of the
 * window, so the whole map is in view. Mobile: the list is the page.
 */
export const page = style({
  display: "flex",
  flexDirection: "column",
  height: "100dvh",
  // Short windows scroll rather than squeeze the map away.
  minHeight: 720,
  "@media": {
    [mobile]: {
      height: "auto",
      minHeight: "100svh",
    },
  },
});

export const intro = style({
  display: "grid",
  gap: 10,
  padding: "16px 28px 20px",
  "@media": {
    [mobile]: {
      padding: "14px 16px 16px",
    },
  },
});

export const topBar = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 10,
});

export const back = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  color: vars.color.ink,
  textDecoration: "none",
});

globalStyle(`${back} svg`, {
  width: 16,
  height: 16,
});

export const identity = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 14,
});

export const logo = style({
  flex: "0 0 auto",
  display: "grid",
  placeItems: "center",
  width: 56,
  height: 56,
  overflow: "hidden",
  borderRadius: 13,
  objectFit: "contain",
});

export const heading = style({
  flex: "1 1 220px",
  minWidth: 0,
});

globalStyle(`${heading} h1`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(22px, 3vw, 30px)",
  lineHeight: 1.15,
});

globalStyle(`${heading} p`, {
  margin: "4px 0 0",
  color: vars.color.muted,
  fontSize: 13,
});

export const actions = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
});

export const summary = style({
  maxWidth: 760,
  margin: 0,
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.5,
});

export const contacts = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 16,
  fontSize: 14,
  selectors: {
    "&:empty": {
      display: "none",
    },
  },
});

export const about = style({
  maxWidth: 760,
});

globalStyle(`${about} > summary`, {
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
});

// Scrolls on its own, so opening it never pushes the map off the window.
export const aboutBody = style({
  maxHeight: "30dvh",
  overflowY: "auto",
  paddingTop: 8,
});

export const browser = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(340px, 38%) minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr)",
  borderTop: `1px solid ${vars.color.line}`,
  "@media": {
    [mobile]: {
      flex: "none",
      gridTemplateColumns: "minmax(0, 1fr)",
      gridTemplateRows: "auto",
    },
  },
});

export const listPane = style({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
  borderRight: `1px solid ${vars.color.line}`,
});

export const listHeader = style({
  display: "grid",
  gap: 10,
  padding: "14px 20px",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const listTitle = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 10,
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${listTitle} h2`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 18,
});

export const filters = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const search = style({
  flex: "1 1 180px",
  minWidth: 0,
  padding: "8px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  // 16px keeps iOS from zooming the page on focus.
  fontSize: 16,
});

export const list = style({
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  padding: "4px 20px 24px",
  "@media": {
    [mobile]: {
      overflowY: "visible",
    },
  },
});

export const region = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${region} h3`, {
  margin: "14px 0 0",
  color: vars.color.ink,
  fontSize: 15,
});

export const group = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${group} h4`, {
  margin: "6px 0 0",
  color: vars.color.ink,
  fontSize: 13,
});

globalStyle(`${group} h5`, {
  margin: "4px 0 0",
  color: vars.color.muted,
  fontSize: 12,
});

export const empty = style({
  margin: 0,
  padding: "16px 20px",
  color: vars.color.muted,
  fontSize: 14,
});

export const showAll = style({
  padding: 0,
  border: 0,
  background: "transparent",
  color: vars.color.accent,
  font: "inherit",
  fontWeight: 700,
  cursor: "pointer",
  textDecoration: "underline",
  textUnderlineOffset: 3,
});

// Keep the last card clear of the floating "Map" button on phones.
globalStyle(`body:has(${page}) ${siteFooterStyles.footer}`, {
  "@media": {
    [mobile]: {
      paddingBottom: "calc(72px + env(safe-area-inset-bottom))",
    },
  },
});
