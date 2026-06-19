import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 960px)",
  margin: "0 auto",
  padding: "clamp(44px, 7vw, 80px) 0 88px",
});
export const header = style({ display: "grid", gap: 12, marginBottom: 32 });
export const eyebrow = style({
  margin: 0,
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});
export const title = style({ margin: 0, fontSize: "clamp(38px, 7vw, 64px)", lineHeight: 1 });
export const intro = style({ margin: 0, maxWidth: 680, color: vars.color.muted, lineHeight: 1.6 });
export const section = style({ display: "grid", gap: 14, marginTop: 32 });
export const list = style({ display: "grid", gap: 12 });
export const card = style({
  display: "grid",
  gap: 12,
  padding: 22,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 18,
  background: vars.color.white,
});
export const cardHeader = style({
  display: "flex",
  alignItems: "start",
  justifyContent: "space-between",
  gap: 16,
});
export const cardTitle = style({ margin: 0, fontSize: 22 });
export const muted = style({ margin: 0, color: vars.color.muted, lineHeight: 1.5 });
export const actions = style({ display: "flex", flexWrap: "wrap", gap: 10 });
export const primary = style({
  display: "inline-flex",
  minHeight: 42,
  alignItems: "center",
  padding: "0 16px",
  border: 0,
  borderRadius: 8,
  background: vars.color.ink,
  color: vars.color.white,
  fontWeight: 700,
  textDecoration: "none",
  cursor: "pointer",
});
export const secondary = style([
  primary,
  {
    border: `1px solid ${vars.color.lineStrong}`,
    background: vars.color.white,
    color: vars.color.ink,
  },
]);
export const danger = style([secondary, { color: "#9b2c2c" }]);
export const field = style({ display: "grid", gap: 7 });
export const input = style({
  minHeight: 44,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  font: "inherit",
});
export const textarea = style([input, { minHeight: 110, padding: 12, resize: "vertical" }]);
export const form = style({ display: "grid", gap: 18, maxWidth: 680 });
export const status = style({
  display: "inline-flex",
  width: "fit-content",
  padding: "5px 9px",
  borderRadius: 999,
  background: vars.color.paper,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  textTransform: "capitalize",
});
