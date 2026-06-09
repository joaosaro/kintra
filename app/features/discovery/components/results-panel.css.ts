import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";

export const panel = style({
  minWidth: 0,
  borderRight: `1px solid ${vars.color.line}`,
  background: "rgba(255,253,250,.94)",
});

export const search = style({
  display: "grid",
  gridTemplateColumns: "140px 150px minmax(180px,1fr)",
  gap: 12,
  padding: 28,
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 1180px)": {
      gridTemplateColumns: "1fr 1fr",
    },
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "1fr",
      padding: 16,
    },
  },
});
globalStyle(`${search} select, ${search} input`, {
  width: "100%",
  minHeight: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  padding: "0 14px",
});

export const meta = style({
  display: "flex",
  justifyContent: "space-between",
  padding: "22px 28px 12px",
});

export const list = style({
  padding: "0 28px",
  "@media": {
    "screen and (max-width: 620px)": { padding: "0 16px" },
  },
});

export const row = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "auto minmax(0,1fr) auto",
  gap: 18,
  padding: "20px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const select = style({
  position: "absolute",
  inset: 0,
  zIndex: 0,
  border: 0,
  background: "transparent",
  fontSize: 0,
});

export const copy = style({
  position: "relative",
  zIndex: 1,
  minWidth: 0,
  pointerEvents: "none",
});
globalStyle(`${copy} a`, { pointerEvents: "auto", fontWeight: 750 });
globalStyle(`${copy} p`, { margin: "4px 0 0", lineHeight: 1.4 });

export const heading = style({
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  "@media": {
    "screen and (max-width: 620px)": {
      flexDirection: "column",
      gap: 2,
    },
  },
});
globalStyle(`${heading} span`, { color: vars.color.muted, fontSize: 14 });

export const category = style({ fontWeight: 700 });

export const save = style({
  position: "relative",
  zIndex: 1,
  alignSelf: "center",
  border: 0,
  background: "transparent",
});
globalStyle(`${save} svg`, { width: 18 });

export const empty = style({
  padding: "48px 28px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 10,
  textAlign: "center",
  color: vars.color.muted,
});
globalStyle(`${empty} svg`, { width: 28, opacity: 0.4, marginBottom: 4 });
globalStyle(`${empty} p`, { margin: 0, lineHeight: 1.5 });

export const emptyAction = style({
  marginTop: 12,
  display: "inline-block",
  padding: "10px 22px",
  background: vars.color.ink,
  color: vars.color.paper,
  borderRadius: vars.radius.round,
  textDecoration: "none",
  fontSize: 14,
  fontWeight: 600,
});
