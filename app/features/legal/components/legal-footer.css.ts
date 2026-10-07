import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const footer = style({
  display: "grid",
  gap: 10,
  padding: "24px clamp(18px, 4vw, 36px) 32px",
  borderTop: `1px solid ${vars.color.line}`,
  background: `color-mix(in srgb, ${vars.color.paper} 94%, transparent)`,
  color: vars.color.muted,
});

export const label = style({
  margin: 0,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const links = style({
  display: "flex",
  flexWrap: "wrap",
  gap: "8px 16px",
});

export const link = style({
  color: vars.color.muted,
  fontSize: 13,
  fontWeight: 650,
  textDecoration: "underline",
  textUnderlineOffset: 4,
  selectors: {
    "&:hover": { color: vars.color.accent },
  },
});
