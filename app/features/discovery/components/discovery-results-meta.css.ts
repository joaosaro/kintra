import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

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
