import { style } from "@vanilla-extract/css";

export const list = style({
  padding: "0 28px",
  "@media": {
    "screen and (max-width: 620px)": { padding: "0 16px" },
  },
});
