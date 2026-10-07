import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const hero = style({
  textAlign: "center",
  padding: "40px 24px 30px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: vars.color.paper,
});

export const title = style({
  fontFamily: vars.font.brand,
  fontWeight: 700,
  fontSize: "clamp(25px, 4vw, 34px)",
  letterSpacing: "-0.02em",
  color: vars.color.ink,
  margin: 0,
});

export const subtitle = style({
  fontSize: 15.5,
  lineHeight: 1.5,
  color: vars.color.muted,
  maxWidth: 620,
  margin: "10px auto 0",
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
    "screen and (max-width: 760px)": { paddingLeft: 10 },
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
  "::placeholder": { color: vars.color.muted },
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
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 2,
  minWidth: 0,
});

export const optionsDivider = style({
  flex: "0 0 auto",
  width: 1,
  height: 18,
  background: vars.color.line,
  margin: "0 4px",
});
