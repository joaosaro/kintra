import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const footer = style({
  width: "100%",
  borderTop: `1px solid ${vars.color.line}`,
  background: vars.color.soft,
  color: vars.color.muted,
});

export const inner = style({
  display: "grid",
  gridTemplateColumns: "minmax(200px, 1.4fr) repeat(3, minmax(0, 1fr))",
  gap: "32px 40px",
  padding: "40px clamp(18px, 4vw, 36px) 48px",
  "@media": {
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    },
    "screen and (max-width: 420px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const brand = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: 20,
  color: vars.color.ink,
  "@media": {
    "screen and (max-width: 900px)": {
      gridColumn: "1 / -1",
    },
  },
});

export const group = style({
  display: "grid",
  alignContent: "start",
  gap: 12,
});

export const groupLabel = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const list = style({
  display: "grid",
  gap: 10,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const link = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 600,
  selectors: {
    "&:hover": {
      color: vars.color.accent,
    },
    '&[aria-current="page"]': {
      color: vars.color.ink,
      fontWeight: 750,
    },
  },
});

export const linkButton = style([
  link,
  {
    padding: 0,
    border: 0,
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
  },
]);

export const icon = style({
  width: 16,
  height: 16,
});
