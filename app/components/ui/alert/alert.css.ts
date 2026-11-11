import { style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const alert = style({
  padding: "13px 15px",
  border: "1px solid",
  borderRadius: vars.radius.control,
  fontSize: 14,
  lineHeight: 1.5,
});

export const tones = styleVariants({
  info: {
    color: vars.color.info,
    background: vars.color.infoSoft,
    borderColor: vars.color.info,
  },
  success: {
    color: vars.color.positive,
    background: vars.color.positiveSoft,
    borderColor: vars.color.positive,
  },
  warning: {
    color: vars.color.warning,
    background: vars.color.warningSoft,
    borderColor: vars.color.warning,
  },
  error: {
    color: vars.color.danger,
    background: vars.color.dangerSoft,
    borderColor: vars.color.danger,
  },
});
