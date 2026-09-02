import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const umbrellaContext = style({
  margin: "3px 0 0",
  color: vars.color.info,
  fontSize: 12,
  fontWeight: 700,
});
