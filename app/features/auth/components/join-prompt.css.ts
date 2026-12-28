import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

const closeSize = 32;
// Room kept free at the bottom of the page while the card is open.
const promptClearance = 240;

/**
 * Same surface as the profile tip, floating at the page edge instead of hanging
 * from a control. Bottom left on desktop: the right side holds the profile's
 * Save, Share and people panel, which the prompt must not cover.
 */
export const prompt = style({
  position: "fixed",
  bottom: 24,
  left: 24,
  zIndex: zIndex.nudge,
  width: 360,
  padding: vars.space.md,
  border: `1px solid color-mix(in srgb, ${vars.color.accent} 35%, transparent)`,
  borderRadius: 14,
  background: vars.color.accentSoft,
  boxShadow: vars.shadow.floating,
  color: vars.color.ink,
  "@media": {
    "screen and (max-width: 900px)": {
      right: 12,
      bottom: "calc(12px + env(safe-area-inset-bottom))",
      left: 12,
      width: "auto",
    },
  },
});

// The card is fixed over the page, so keyboard focus could land underneath it.
// While it is open, the page scrolls focused controls clear of the bottom edge.
globalStyle(`html:has(${prompt})`, {
  scrollPaddingBottom: promptClearance,
});

// Scroll padding adds no room of its own, so the page also grows by the same
// amount; otherwise the last footer links could never scroll clear of the card.
globalStyle(`body:has(${prompt})`, {
  paddingBottom: promptClearance,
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
  fontWeight: vars.font.strong,
});

export const text = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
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
    // Scoped to the prompt so it overrides the shared icon-button size.
    [`${prompt} &`]: {
      width: closeSize,
      height: closeSize,
      minHeight: closeSize,
    },
  },
});
