import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 900px)",
  margin: "0 auto",
  padding: "clamp(56px, 8vw, 96px) 0 96px",
});

export const intro = style({
  display: "grid",
  gap: 16,
  marginBottom: 36,
  maxWidth: 760,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: vars.font.strong,
  letterSpacing: ".14em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(38px, 6vw, 64px)",
  fontWeight: 550,
  lineHeight: 1,
});

export const description = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.65,
});

export const notice = style({
  margin: 0,
  padding: "14px 16px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.warningSoft,
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.6,
});

export const layout = style({
  display: "grid",
  gridTemplateColumns: "minmax(170px, 0.28fr) minmax(0, 1fr)",
  gap: "clamp(28px, 6vw, 64px)",
  alignItems: "start",
  "@media": {
    "(max-width: 680px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const navigation = style({
  position: "sticky",
  top: 24,
  display: "grid",
  gap: 8,
  "@media": {
    "(max-width: 680px)": {
      position: "static",
      display: "flex",
      flexWrap: "wrap",
    },
  },
});

export const navigationLink = style({
  padding: "8px 10px",
  borderRadius: vars.radius.control,
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 650,
  selectors: {
    "&:hover": {
      background: vars.color.soft,
      color: vars.color.ink,
    },
  },
});

export const navigationLinkActive = style({
  background: vars.color.soft,
  color: vars.color.accent,
});

export const content = style({
  display: "grid",
  gap: 32,
});

export const section = style({
  display: "grid",
  gap: 12,
  scrollMarginTop: 24,
});

export const sectionTitle = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: 26,
  fontWeight: 650,
  lineHeight: 1.15,
});

export const paragraph = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: 16,
  lineHeight: 1.75,
});

export const list = style({
  display: "grid",
  gap: 10,
  margin: 0,
  paddingLeft: 22,
  color: vars.color.ink,
  fontSize: 16,
  lineHeight: 1.7,
});

export const inlineLink = style({
  color: vars.color.info,
  textDecoration: "underline",
  textUnderlineOffset: 3,
});

export const version = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
});

export const contextual = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.6,
});

export const contextualLink = style({
  color: vars.color.info,
  textDecoration: "underline",
  textUnderlineOffset: 3,
});
