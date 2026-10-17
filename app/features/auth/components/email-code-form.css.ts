import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const form = style({
  display: "grid",
  gap: 12,
  margin: 0,
});

export const codeInput = style({
  minHeight: 54,
  fontFamily: '"SFMono-Regular", Menlo, Consolas, "Courier New", monospace',
  fontSize: 26,
  fontWeight: vars.font.strong,
  letterSpacing: ".4em",
  textAlign: "center",
});

export const status = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.5,
  selectors: {
    "&:empty": {
      display: "none",
    },
  },
});

export const error = style({
  margin: 0,
  padding: 14,
  border: `1px solid color-mix(in srgb, ${vars.color.danger} 30%, transparent)`,
  borderRadius: 12,
  background: vars.color.dangerSoft,
  color: vars.color.danger,
  lineHeight: 1.45,
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "space-between",
  gap: 8,
});
