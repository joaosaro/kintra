import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 720px)",
  margin: "0 auto",
  padding: "clamp(64px, 9vw, 120px) 0 100px",
});

export const intro = style({
  marginBottom: "clamp(40px, 6vw, 72px)",
});

export const eyebrow = style({
  margin: "0 0 18px",
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".14em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(44px, 7vw, 76px)",
  fontWeight: 500,
  letterSpacing: "-.045em",
  lineHeight: 0.96,
  color: vars.color.ink,
});

export const body = style({
  display: "grid",
  gap: "clamp(20px, 3vw, 32px)",
});

export const para = style({
  margin: 0,
  fontSize: "clamp(17px, 2vw, 20px)",
  lineHeight: 1.72,
  color: vars.color.ink,
});

export const closing = style({
  margin: "clamp(12px, 2vw, 24px) 0 0",
  fontSize: "clamp(20px, 2.6vw, 26px)",
  fontWeight: 500,
  lineHeight: 1.4,
  letterSpacing: "-.02em",
  color: vars.color.ink,
});

export const footer = style({
  marginTop: "clamp(48px, 7vw, 80px)",
  paddingTop: 24,
  borderTop: `1px solid ${vars.color.line}`,
});

export const callout = style({
  marginTop: "clamp(40px, 6vw, 64px)",
  padding: "24px",
  borderRadius: 24,
  background: vars.color.soft,
  border: `1px solid ${vars.color.line}`,
  display: "grid",
  gap: 12,
});

export const calloutTitle = style({
  margin: 0,
  fontSize: 18,
  fontWeight: 650,
  color: vars.color.ink,
});

export const calloutText = style({
  margin: 0,
  fontSize: 15,
  lineHeight: 1.7,
  color: vars.color.muted,
});

export const calloutLink = style({
  color: vars.color.positive,
  fontWeight: 700,
  textDecoration: "none",
});

export const notice = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.6,
  fontStyle: "italic",
});
