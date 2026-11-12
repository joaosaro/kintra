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

// Decorative cue for links that open a new tab; the announcement is in visuallyHidden text.
export const externalIcon = style({
  display: "inline-block",
  width: "0.85em",
  height: "0.85em",
  marginInlineStart: "0.25em",
  verticalAlign: "-0.05em",
});

export const visuallyHidden = style({
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  border: 0,
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
});
