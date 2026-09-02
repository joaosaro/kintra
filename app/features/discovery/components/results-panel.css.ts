import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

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
