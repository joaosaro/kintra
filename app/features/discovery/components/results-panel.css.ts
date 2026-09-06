import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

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

export const resultsHeader = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
  padding: "14px 28px 8px",
  "@media": {
    "screen and (max-width: 620px)": {
      display: "grid",
      padding: "12px 16px 6px",
    },
  },
});

export const resultsActions = style({
  display: "flex",
  alignItems: "center",
  gap: 4,
  "@media": {
    "screen and (max-width: 620px)": {
      width: "100%",
      justifyContent: "space-between",
    },
  },
});
