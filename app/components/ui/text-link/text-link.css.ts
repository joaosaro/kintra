import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

// Global `a` styles reset links to plain text, so inline links need their own visible style.
// accentStrong (not accent) keeps text contrast above 4.5:1 on paper.
export const textLink = style({
  color: vars.color.accentStrong,
  fontWeight: 600,
  textDecoration: "underline",
  textDecorationThickness: 1,
  textUnderlineOffset: 3,
  borderRadius: 2,
  transition: "text-decoration-thickness 120ms ease",
  selectors: {
    "&:hover": {
      textDecorationThickness: 2,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: 2,
    },
  },
});
