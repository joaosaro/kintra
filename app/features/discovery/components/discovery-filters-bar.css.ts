import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const search = style({
  position: "relative",
  padding: "0 28px 12px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 10px",
    },
  },
});

globalStyle(`${search} > svg`, {
  position: "absolute",
  top: 14,
  left: 43,
  zIndex: 1,
  width: 18,
  height: 18,
  color: vars.color.muted,
});

globalStyle(`${search} input`, {
  width: "100%",
  minHeight: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  padding: "0 14px 0 42px",
  boxSizing: "border-box",
});

export const modeSwitch = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: 4,
  margin: "0 28px 12px",
  padding: 4,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.soft,
  "@media": {
    "screen and (max-width: 620px)": {
      margin: "0 16px 12px",
    },
  },
});

export const filters = style({
  display: "flex",
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  padding: "0 28px 14px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 12px",
    },
  },
});

export const sortControls = style({
  display: "flex",
  flexShrink: 0,
  gap: 6,
  marginLeft: "auto",
});
