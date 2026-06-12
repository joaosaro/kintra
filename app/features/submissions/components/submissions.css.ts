import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const main = style({
  width: "min(100% - 36px, 1040px)",
  margin: "0 auto",
  padding: "clamp(48px,7vw,90px) 0 90px",
});
export const header = style({
  display: "flex",
  alignItems: "end",
  justifyContent: "space-between",
  gap: 30,
  paddingBottom: 36,
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 700px)": { alignItems: "start", flexDirection: "column" },
  },
});
export const eyebrow = style({
  margin: "0 0 12px",
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});
globalStyle(`${header} h1`, {
  margin: 0,
  fontSize: "clamp(40px,7vw,72px)",
  fontWeight: 520,
  letterSpacing: "-.05em",
  lineHeight: 1,
});
export const primary = style({
  minHeight: 48,
  display: "inline-flex",
  alignItems: "center",
  padding: "0 18px",
  borderRadius: 8,
  background: vars.color.ink,
  color: "#fff",
  fontWeight: 700,
});
export const empty = style({ maxWidth: 560, padding: "56px 0" });
globalStyle(`${empty} h2`, { margin: "0 0 10px", fontSize: 26 });
globalStyle(`${empty} p`, { color: vars.color.muted, lineHeight: 1.6 });
export const list = style({ display: "grid" });
export const row = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 24,
  padding: "28px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": { alignItems: "start", flexDirection: "column" },
  },
});
globalStyle(`${row} h2`, { margin: "7px 0", fontSize: 23 });
globalStyle(`${row} p`, { margin: 0, color: vars.color.muted });
export const status = style({ color: vars.color.positive, fontSize: 13, fontWeight: 750 });
export const rowActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 9,
});
globalStyle(`${rowActions} a, ${rowActions} button`, {
  minHeight: 40,
  display: "inline-flex",
  alignItems: "center",
  padding: "0 13px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 7,
  background: "#fff",
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 650,
  cursor: "pointer",
});
export const back = style({ display: "inline-flex", marginBottom: 34, color: vars.color.muted });
export const notice = style({
  margin: "0 0 28px",
  padding: "14px 16px",
  borderLeft: `3px solid ${vars.color.positive}`,
  background: vars.color.soft,
});
export const detailHeader = style({
  display: "flex",
  alignItems: "end",
  justifyContent: "space-between",
  gap: 30,
  paddingBottom: 38,
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 700px)": { alignItems: "start", flexDirection: "column" },
  },
});
globalStyle(`${detailHeader} h1`, {
  margin: 0,
  fontSize: "clamp(40px,7vw,72px)",
  fontWeight: 520,
  letterSpacing: "-.05em",
  lineHeight: 1,
});
export const details = style({ margin: 0 });
globalStyle(`${details} > div`, {
  display: "grid",
  gridTemplateColumns: "minmax(150px,.35fr) minmax(0,1fr)",
  gap: 28,
  padding: "22px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});
globalStyle(`${details} dt`, { color: vars.color.muted, fontWeight: 650 });
globalStyle(`${details} dd`, { margin: 0, overflowWrap: "anywhere", lineHeight: 1.55 });
export const gallery = style({ paddingTop: 42 });
globalStyle(`${gallery} h2`, { margin: "0 0 20px" });
globalStyle(`${gallery} > div`, {
  display: "grid",
  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
  gap: 14,
});
globalStyle(`${gallery} figure`, { margin: 0 });
globalStyle(`${gallery} img`, { width: "100%", aspectRatio: "4/3", objectFit: "cover" });
globalStyle(`${gallery} figcaption`, { marginTop: 7, color: vars.color.muted, fontSize: 13 });
