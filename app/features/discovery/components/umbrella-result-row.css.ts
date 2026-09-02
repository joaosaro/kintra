import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

import { row } from "./result-row.css";

export const umbrellaRow = style([
  row,
  {
    gridTemplateColumns: "auto minmax(0,1fr)",
    background: "rgba(45,111,130,.055)",
    selectors: {
      "&::before": {
        content: "",
        position: "absolute",
        inset: "12px auto 12px 0",
        width: 3,
        borderRadius: vars.radius.round,
        background: vars.color.info,
      },
    },
    "@media": {
      "screen and (max-width: 620px)": {
        gridTemplateColumns: "44px minmax(0,1fr)",
      },
    },
  },
]);

export const umbrellaDescription = style({
  display: "-webkit-box",
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const umbrellaChildren = style({
  display: "grid",
  gap: 6,
  marginTop: 12,
});

globalStyle(`${umbrellaChildren} button`, {
  display: "flex",
  minWidth: 0,
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
  padding: "8px 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: "rgba(255,255,255,.78)",
  color: vars.color.ink,
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
  pointerEvents: "auto",
});

globalStyle(`${umbrellaChildren} span`, {
  minWidth: 0,
  overflow: "hidden",
  fontSize: 13,
  fontWeight: 750,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${umbrellaChildren} small`, {
  flex: "0 1 auto",
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 12,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});
