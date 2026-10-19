import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

import { row } from "./result-row.css";

export const umbrellaRow = style([
  row,
  {
    gridTemplateColumns: "auto minmax(0,1fr)",
    background: `color-mix(in srgb, ${vars.color.accent} 5%, transparent)`,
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
        gridTemplateColumns: "56px minmax(0,1fr)",
      },
    },
  },
]);

export const countLine = style({
  marginBottom: 6,
});
