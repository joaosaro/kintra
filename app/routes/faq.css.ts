import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: `radial-gradient(circle at top left, ${vars.color.accentSoft}, transparent 30%), linear-gradient(180deg, ${vars.color.soft} 0%, ${vars.color.paper} 100%)`,
});

export const main = style({
  width: "min(100% - 36px, 840px)",
  margin: "0 auto",
  padding: "clamp(64px, 9vw, 120px) 0 100px",
});

export const intro = style({
  marginBottom: "clamp(32px, 6vw, 56px)",
  display: "grid",
  gap: 16,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".14em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(42px, 7vw, 72px)",
  fontWeight: 500,
  letterSpacing: "-.045em",
  lineHeight: 0.96,
  color: vars.color.ink,
});

export const description = style({
  margin: 0,
  maxWidth: 620,
  color: vars.color.muted,
  fontSize: "clamp(17px, 2vw, 20px)",
  lineHeight: 1.65,
});

export const betaNote = style({
  margin: 0,
  maxWidth: 720,
  padding: "14px 16px",
  borderRadius: 16,
  background: `color-mix(in srgb, ${vars.color.accent} 8%, transparent)`,
  border: `1px solid ${vars.color.line}`,
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.6,
});

export const list = style({
  display: "grid",
  gap: 18,
});

export const item = style({
  background: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 28,
  padding: "24px clamp(20px, 3vw, 30px)",
  backdropFilter: "blur(6px)",
  display: "grid",
  gap: 14,
});

export const question = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(24px, 3.2vw, 32px)",
  fontWeight: 550,
  lineHeight: 1.1,
  letterSpacing: "-.03em",
});

export const answer = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(16px, 1.8vw, 18px)",
  lineHeight: 1.75,
});
