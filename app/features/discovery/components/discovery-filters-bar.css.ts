import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const search = style({
  padding: "0 28px 20px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 12px",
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

export const modeSwitch = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: 4,
  margin: "0 28px 14px",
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
  gap: 8,
  padding: "0 28px 20px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "0 16px 16px",
      overflowX: "auto",
      overscrollBehaviorX: "contain",
      scrollbarWidth: "none",
      WebkitOverflowScrolling: "touch",
    },
  },
});

globalStyle(`${filters}::-webkit-scrollbar`, { display: "none" });
