import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const panel = style({
  minWidth: 0,
  borderRight: `1px solid ${vars.color.line}`,
  background: "rgba(255,253,250,.94)",
  height: "100%",
  overflowY: "auto",
  "@media": {
    "screen and (max-width: 900px)": { height: "auto", overflowY: "visible" },
  },
});

export const search = style({
  padding: 28,
  paddingBottom: 20,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: 16,
      paddingBottom: 12,
    },
  },
});
globalStyle(`${search} input`, {
  width: "100%",
  minHeight: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  padding: "0 14px",
  boxSizing: "border-box",
});

export const filters = style({
  display: "flex",
  gap: 8,
  padding: "0 28px 20px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 16px",
    },
  },
});

export const filterChipWrap = style({ position: "relative" });

export const filterChip = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: "white",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  whiteSpace: "nowrap",
  color: vars.color.ink,
});

export const filterChipActive = style({
  borderColor: "currentColor",
});

export const popoverBackdrop = style({
  position: "fixed",
  inset: 0,
  zIndex: zIndex.popoverBackdrop,
});

export const popover = style({
  position: "absolute",
  top: "calc(100% + 6px)",
  left: 0,
  zIndex: zIndex.popover,
  minWidth: 200,
  background: "#fff",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  boxShadow: "0 4px 16px rgba(0,0,0,.10)",
  overflow: "hidden",
});

export const popoverSearch = style({
  display: "block",
  width: "100%",
  padding: "10px 14px",
  border: 0,
  borderBottom: `1px solid ${vars.color.line}`,
  background: "transparent",
  font: "inherit",
  fontSize: 13,
  color: vars.color.ink,
  outline: "none",
  boxSizing: "border-box",
});

export const popoverList = style({
  padding: "4px 0",
  maxHeight: "clamp(200px, 50vh, 400px)",
  overflowY: "auto",
});

export const popoverOption = style({
  display: "block",
  width: "100%",
  padding: "9px 16px",
  border: 0,
  background: "transparent",
  textAlign: "left",
  font: "inherit",
  fontSize: 14,
  cursor: "pointer",
  color: vars.color.ink,
  selectors: {
    "&:hover": { background: "#f5f5f3" },
  },
});

export const popoverOptionCity = style({
  fontWeight: 700,
});

export const popoverOptionNeighborhood = style({
  paddingLeft: 28,
  fontSize: 13,
  color: vars.color.muted,
  selectors: {
    "&:hover": { color: vars.color.ink },
  },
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
  cursor: "pointer",
  padding: 0,
});
globalStyle(`${save} svg`, { width: 18 });

export const saveActive = style({});
globalStyle(`${saveActive} svg`, { fill: "currentColor" });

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
