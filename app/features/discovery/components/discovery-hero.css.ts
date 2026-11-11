import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const hero = style({
  textAlign: "center",
  padding: "40px 24px 30px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: vars.color.paper,
});

// Three columns with equal outer tracks keep the headline on the page's
// centre line; the guide button sits in the right track instead of pushing
// the title left.
export const titleRow = style({
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  columnGap: 6,
});

globalStyle(`${titleRow} > h1`, {
  gridColumn: 2,
});

globalStyle(`${titleRow} > :not(h1)`, {
  gridColumn: 3,
  justifySelf: "start",
});

export const title = style({
  fontFamily: vars.font.brand,
  fontWeight: 700,
  fontSize: "clamp(25px, 4vw, 34px)",
  letterSpacing: "-0.02em",
  color: vars.color.ink,
  margin: 0,
});

export const searchBar = style({
  display: "flex",
  alignItems: "center",
  width: "min(900px, 100%)",
  margin: "24px auto 0",
  boxSizing: "border-box",
  background: vars.color.white,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  padding: "6px 8px 6px 18px",
  boxShadow: vars.shadow.floating,
  textAlign: "left",
  transition: "border-color 140ms ease, box-shadow 140ms ease",
  selectors: {
    "&:focus-within": {
      borderColor: vars.color.accent,
      boxShadow: `0 0 0 4px ${vars.color.accentSoft}, ${vars.shadow.floating}`,
    },
  },
  "@media": {
    "screen and (max-width: 760px)": {
      flexDirection: "column",
      alignItems: "stretch",
      borderRadius: 20,
      padding: "6px 8px 8px",
    },
  },
});

export const searchField = style({
  display: "flex",
  flex: 1,
  alignItems: "center",
  minWidth: 0,
  minHeight: 40,
  "@media": {
    "screen and (max-width: 760px)": {
      paddingLeft: 10,
    },
  },
});

export const searchIcon = style({
  flex: "0 0 auto",
  color: vars.color.accent,
  display: "inline-flex",
});

export const searchInput = style({
  flex: 1,
  minWidth: 0,
  border: "none",
  outline: "none",
  background: "transparent",
  fontSize: 15,
  color: vars.color.ink,
  marginLeft: 10,
  "::placeholder": {
    color: vars.color.muted,
  },
});

export const divider = style({
  flex: "0 0 auto",
  width: 1,
  height: 28,
  background: vars.color.line,
  margin: "0 8px",
  "@media": {
    "screen and (max-width: 760px)": {
      width: "auto",
      height: 1,
      margin: "4px 2px 6px",
    },
  },
});

export const options = style({
  position: "relative",
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 2,
  minWidth: 0,
  "@media": {
    // Stacked bar: one line of options under the search field. Chips that
    // don't fit move into More filters (see useOverflowingFilters); the
    // location label truncates if even that isn't enough.
    "screen and (max-width: 760px)": {
      flexWrap: "nowrap",
    },
  },
});

// For bars without overflow handling (the ideas hero): wrap the options onto
// more lines instead of letting them run off a narrow screen.
export const optionsWrapping = style({
  "@media": {
    "screen and (max-width: 760px)": {
      flexWrap: "wrap",
    },
  },
});

globalStyle(`${options} > *`, {
  flexShrink: 0,
});

globalStyle(`${options} > :first-child`, {
  flexShrink: 1,
});

export const option = style({
  display: "flex",
  minWidth: 0,
});

// Still laid out (so its width can be measured) but out of the flow and
// invisible; its filter is offered inside More filters instead.
export const optionHidden = style({
  position: "absolute",
  top: 0,
  left: 0,
  display: "flex",
  visibility: "hidden",
  pointerEvents: "none",
});

export const optionsDivider = style({
  flex: "0 0 auto",
  width: 1,
  height: 18,
  background: vars.color.line,
  margin: "0 4px",
});

// A wrapped row has no neighbour to separate, so the divider would dangle.
globalStyle(`${optionsWrapping} > ${optionsDivider}`, {
  "@media": {
    "screen and (max-width: 760px)": {
      display: "none",
    },
  },
});
