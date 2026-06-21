import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top left, rgba(62, 124, 56, 0.12), transparent 30%), linear-gradient(180deg, #f7f3ea 0%, #fcfbf7 100%)",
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
  color: vars.color.positive,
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

export const faqSection = style({
  display: "grid",
  gap: 24,
});

export const betaNote = style({
  margin: 0,
  maxWidth: 720,
  padding: "14px 16px",
  borderRadius: 16,
  background: "rgba(62, 124, 56, 0.08)",
  border: `1px solid ${vars.color.line}`,
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.6,
});

export const faqList = style({
  display: "grid",
  gap: 18,
});

export const faqItem = style({
  background: "rgba(255,255,255,0.72)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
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
});

export const answer = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(16px, 1.8vw, 18px)",
  lineHeight: 1.75,
});

export const manifestoSection = style({
  maxWidth: 720,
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

export const notice = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.6,
  fontStyle: "italic",
});
