import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 920px)",
  margin: "0 auto",
  padding: "clamp(56px, 8vw, 104px) 0 80px",
});

export const intro = style({
  maxWidth: 620,
  paddingBottom: 36,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const eyebrow = style({
  margin: "0 0 14px",
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(46px, 8vw, 82px)",
  fontWeight: 520,
  letterSpacing: "-.055em",
  lineHeight: 0.95,
});

export const description = style({
  maxWidth: 480,
  margin: "22px 0 0",
  color: vars.color.muted,
  fontSize: 17,
  lineHeight: 1.6,
});

export const details = style({
  maxWidth: 720,
  margin: "42px 0 0",
  borderTop: `1px solid ${vars.color.lineStrong}`,
});

export const row = style({
  display: "grid",
  gridTemplateColumns: "minmax(120px, .35fr) minmax(0, 1fr)",
  gap: 28,
  margin: 0,
  padding: "24px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 560px)": {
      gridTemplateColumns: "1fr",
      gap: 7,
      padding: "20px 0",
    },
  },
});

export const label = style({
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 650,
});

export const value = style({
  minWidth: 0,
  margin: 0,
  overflowWrap: "anywhere",
  fontSize: "clamp(18px, 2.5vw, 22px)",
  fontWeight: 560,
});
