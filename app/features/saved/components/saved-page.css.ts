import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 860px)",
  margin: "0 auto",
  padding: "clamp(48px, 7vw, 80px) 0 96px",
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
  margin: "0 0 40px",
  fontSize: "clamp(38px, 6vw, 68px)",
  fontWeight: 520,
  letterSpacing: "-.055em",
  lineHeight: 0.98,
});
export const empty = style({
  padding: "56px 0",
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.6,
  borderTop: `1px solid ${vars.color.line}`,
});
export const list = style({
  display: "grid",
  borderTop: `1px solid ${vars.color.line}`,
});
export const item = style({
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) auto",
  gap: 20,
  alignItems: "center",
  padding: "20px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": { "screen and (max-width: 560px)": { gridTemplateColumns: "1fr" } },
});
export const itemLink = style({
  display: "block",
  textDecoration: "none",
  color: "inherit",
});
export const itemCategory = style({
  margin: "0 0 4px",
  color: vars.color.positive,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".1em",
  textTransform: "uppercase",
});
export const itemName = style({ margin: "0 0 4px", fontSize: 20, fontWeight: 550 });
globalStyle(`${itemLink}:hover ${itemName}`, { textDecoration: "underline" });
export const itemMeta = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});
export const unsaveForm = style({ flexShrink: 0 });
export const unsaveBtn = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "8px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 6,
  background: "transparent",
  fontSize: 13,
  color: vars.color.muted,
  cursor: "pointer",
  selectors: {
    "&:hover": { borderColor: vars.color.lineStrong, color: vars.color.ink },
  },
});
