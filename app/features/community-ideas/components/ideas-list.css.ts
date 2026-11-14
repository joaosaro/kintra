import { globalStyle, style } from "@vanilla-extract/css";

import {
  inlineTriggerLabel,
  inlineTriggerProminent,
} from "~/features/discovery/components/filter-chip.css";
import { vars } from "~/styles/theme.css";

/* Intro */

export const hero = style({
  padding: "40px 24px 24px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: vars.color.paper,
  textAlign: "center",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "28px 16px 20px",
    },
  },
});

export const title = style({
  margin: 0,
  fontSize: "clamp(28px,4.4vw,44px)",
  fontWeight: 540,
  lineHeight: 1.08,
});

export const intro = style({
  maxWidth: 560,
  margin: "12px auto 0",
  color: vars.color.muted,
  fontSize: 16,
  lineHeight: 1.5,
});

export const introActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: vars.space.sm,
  margin: "20px 0 28px",
});

/* Place comes first in the ideas search bar: where, then what. */
export const placeOption = style({
  flexShrink: 0,
  maxWidth: "45%",
  "@media": {
    "screen and (max-width: 760px)": {
      maxWidth: "none",
    },
  },
});

// The place leads this bar and has room, so it may show more than the
// Communities bar allows (e.g. the whole "Lisbon Metropolitan Area").
globalStyle(`${placeOption} ${inlineTriggerProminent} ${inlineTriggerLabel}`, {
  maxWidth: "28ch",
});

/* Show more */

export const showMore = style({
  display: "grid",
  justifyItems: "center",
  gap: vars.space.sm,
  marginTop: vars.space.lg,
  color: vars.color.muted,
  fontSize: 13,
});

/* Needs filter */

export const needsFilter = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  minWidth: 0,
  margin: "16px 0 0",
  padding: 0,
  border: 0,
});

export const needsLegend = style({
  float: "left",
  marginRight: 4,
  padding: 0,
  color: vars.color.muted,
  fontSize: 14,
});

export const needOption = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  minHeight: vars.control.sm,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontSize: 13,
  fontWeight: vars.font.label,
  cursor: "pointer",
  selectors: {
    "&:hover": {
      borderColor: vars.color.ink,
    },
    "&[aria-pressed='true']": {
      borderColor: vars.color.accent,
      background: vars.color.accentSoft,
      color: vars.color.accentStrong,
    },
  },
});

globalStyle(`${needOption} svg`, {
  width: 14,
  height: 14,
});

/* Demoted filters */

export const moreFilters = style({
  marginTop: 12,
});

globalStyle(`${moreFilters} > summary`, {
  width: "fit-content",
  margin: "0 auto",
  color: vars.color.muted,
  fontSize: 13,
  cursor: "pointer",
});
globalStyle(`${moreFilters} > summary:hover`, {
  color: vars.color.ink,
});

export const moreFiltersRow = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "center",
  gap: vars.space.sm,
  marginTop: 12,
});

/* Sort */

export const sort = style({
  display: "inline-flex",
  alignItems: "center",
  gap: vars.space.sm,
  color: vars.color.muted,
  fontSize: 13,
});

export const sortSelect = style({
  minHeight: vars.control.sm,
  padding: "0 10px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  fontSize: 13,
  fontWeight: vars.font.label,
});

/* Guide */

export const guide = style({
  width: "min(100% - 32px, 520px)",
  padding: vars.space.lg,
  border: 0,
  borderRadius: 16,
  background: vars.color.white,
  color: vars.color.ink,
  boxShadow: vars.shadow.floating,
  selectors: {
    "&::backdrop": {
      background: "rgba(24, 24, 24, 0.42)",
    },
  },
});

export const guideTop = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: vars.space.md,
});

globalStyle(`${guideTop} h2`, {
  margin: 0,
  fontSize: 24,
  lineHeight: 1.2,
});

export const guideIntro = style({
  margin: "8px 0 0",
  color: vars.color.muted,
  lineHeight: 1.5,
});

export const guideSteps = style({
  display: "grid",
  gap: vars.space.md,
  margin: `${vars.space.lg} 0`,
  padding: 0,
  listStyle: "none",
});

globalStyle(`${guideSteps} li`, {
  display: "grid",
  gridTemplateColumns: "36px minmax(0, 1fr)",
  gap: 12,
  alignItems: "start",
});
globalStyle(`${guideSteps} strong`, {
  display: "block",
  lineHeight: 1.3,
});
globalStyle(`${guideSteps} p`, {
  margin: "2px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const guideIcon = style({
  display: "grid",
  width: 36,
  height: 36,
  placeItems: "center",
  borderRadius: vars.radius.control,
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
});

globalStyle(`${guideIcon} svg`, {
  width: 18,
  height: 18,
});

export const guideActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: vars.space.sm,
});
