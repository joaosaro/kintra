import { keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const banner = style({
  position: "fixed",
  right: 12,
  bottom: "calc(12px + env(safe-area-inset-bottom))",
  left: 12,
  zIndex: zIndex.notice,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px 24px",
  maxWidth: 860,
  margin: "0 auto",
  padding: "12px 16px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 14,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
  color: vars.color.ink,
  selectors: {
    // Waits for the discovery introduction, or any other modal, to close.
    "body:has(dialog[open]) &": {
      display: "none",
    },
  },
  "@media": {
    "screen and (max-width: 620px)": {
      flexDirection: "column",
      alignItems: "stretch",
    },
  },
});

const appear = keyframes({
  from: {
    visibility: "hidden",
  },
  to: {
    visibility: "visible",
  },
});

/** The short delay lets the introduction open first, so the question never flashes behind it. */
export const firstVisitBanner = style([
  banner,
  {
    animation: `${appear} 1ms 500ms both`,
  },
]);

export const text = style({
  margin: 0,
  fontSize: 14,
  lineHeight: 1.45,
});

export const link = style({
  textDecoration: "underline",
});

/** Both answers share one size and style so neither is favoured. */
export const actions = style({
  display: "grid",
  flexShrink: 0,
  gridTemplateColumns: "1fr 1fr",
  gap: 8,
});
