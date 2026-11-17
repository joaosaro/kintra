import { style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

const caretSize = 12;
const closeSize = 32;
const border = `1px solid color-mix(in srgb, ${vars.color.accent} 35%, transparent)`;

const base = style({
  position: "absolute",
  top: "calc(100% + 12px)",
  right: 0,
  zIndex: zIndex.nudge,
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  alignItems: "start",
  gap: 12,
  width: "min(340px, calc(100vw - 36px))",
  padding: vars.space.md,
  border,
  borderRadius: 14,
  // Tinted so the tip stands apart from the page and from the plain account menu.
  background: vars.color.accentSoft,
  boxShadow: vars.shadow.floating,
  color: vars.color.ink,
  // The desktop nav keeps its links on one line; the tip's copy must wrap.
  whiteSpace: "normal",
  "::before": {
    content: '""',
    position: "absolute",
    top: -(caretSize / 2) - 1,
    width: caretSize,
    height: caretSize,
    borderTop: border,
    borderLeft: border,
    background: vars.color.accentSoft,
    transform: "rotate(45deg)",
  },
});

/** Each placement aims the caret at the control that opens the account links. */
export const nudge = styleVariants({
  account: [
    base,
    {
      "::before": {
        right: 26,
      },
    },
  ],
  menu: [
    base,
    {
      "::before": {
        right: 38,
      },
    },
  ],
});

export const body = style({
  display: "grid",
  justifyItems: "start",
  gap: 6,
  minWidth: 0,
  // Leaves room for the close button in the corner.
  paddingRight: closeSize - 8,
});

export const title = style({
  margin: 0,
  overflowWrap: "anywhere",
  fontWeight: vars.font.strong,
});

export const text = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const hint = style({
  margin: 0,
  fontSize: 14,
  fontWeight: vars.font.label,
  lineHeight: 1.45,
});

export const action = style({
  marginTop: vars.space.xs,
});

export const close = style({
  position: "absolute",
  top: 10,
  right: 10,
  selectors: {
    // Scoped to the tip so it overrides the shared icon-button size.
    [`${base} &`]: {
      width: closeSize,
      height: closeSize,
      minHeight: closeSize,
    },
  },
});
