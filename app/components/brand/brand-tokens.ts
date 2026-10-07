import { vars } from "~/styles/theme.css";

/**
 * Brand token aliases — thin convenience wrappers over the design-system custom
 * properties in app/styles/theme.css.ts, which is the single source of truth.
 * Updating a colour there updates the brand (and the whole app) at once.
 */
export const brandFont = vars.font.brand;

export const brandColors = {
  ink: vars.color.ink,
  /** The accent — community. */
  coral: vars.color.accent,
  /** Overlap on ink surfaces. */
  coralDeep: vars.color.accentStrong,
  /** Circle intersection on light. */
  overlap: vars.color.overlap,
  paper: vars.color.paper,
  white: vars.color.white,
} as const;
