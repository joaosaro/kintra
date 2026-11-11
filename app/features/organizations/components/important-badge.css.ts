import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const badge = style({
  position: "relative",
  display: "inline-block",
  marginLeft: 8,
  padding: "1px 8px",
  border: 0,
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
  cursor: "help",
  font: "inherit",
  fontSize: 11,
  fontWeight: vars.font.strong,
  letterSpacing: ".04em",
  lineHeight: 1.6,
  textTransform: "uppercase",
  verticalAlign: "middle",
  selectors: {
    "&::after": {
      content: "attr(data-tooltip)",
      position: "absolute",
      top: "calc(100% + 6px)",
      left: 0,
      zIndex: zIndex.popover,
      display: "none",
      width: "max-content",
      maxWidth: 240,
      padding: "8px 10px",
      borderRadius: vars.radius.control,
      background: vars.color.ink,
      color: vars.color.white,
      fontSize: 12,
      fontWeight: 500,
      letterSpacing: 0,
      lineHeight: 1.4,
      textTransform: "none",
      whiteSpace: "normal",
    },
    "&:hover::after, &:focus-visible::after": {
      display: "block",
    },
  },
});
