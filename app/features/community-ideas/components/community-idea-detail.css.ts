import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const main = style({
  width: "min(100% - 36px, 760px)",
  margin: "0 auto",
  padding: "clamp(24px,5vw,48px) 0 88px",
});

export const visuallyHidden = style({
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
});

/* Header */

export const topBar = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space.md,
  minHeight: vars.control.md,
  marginBottom: vars.space.md,
});

export const backLink = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: vars.font.label,
  textDecoration: "none",
  selectors: {
    "&:hover": {
      color: vars.color.ink,
    },
  },
});

globalStyle(`${backLink} svg`, {
  width: 16,
  height: 16,
});

export const title = style({
  margin: 0,
  fontSize: "clamp(32px,5vw,48px)",
  fontWeight: 540,
  lineHeight: 1.05,
});

export const summary = style({
  margin: "14px 0 0",
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.5,
  whiteSpace: "pre-line",
});

export const meta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "6px 16px",
  marginTop: 18,
  color: vars.color.muted,
  fontSize: 14,
});

export const metaItem = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
});

globalStyle(`${metaItem} svg`, {
  width: 14,
  height: 14,
});
globalStyle(`${metaItem} strong`, {
  color: vars.color.ink,
  fontWeight: vars.font.label,
});

export const statusPill = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 24,
  padding: "0 9px",
  borderRadius: vars.radius.round,
  background: vars.color.warningSoft,
  color: vars.color.warning,
  fontSize: 12,
  fontWeight: vars.font.strong,
});

/* Owner overflow menu */

export const menuWrap = style({
  position: "relative",
});

export const menu = style({
  position: "absolute",
  top: `calc(100% + ${vars.space.xs})`,
  right: 0,
  zIndex: 10,
  display: "grid",
  minWidth: 190,
  padding: vars.space.xs,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
});

export const menuItem = style({
  display: "flex",
  alignItems: "center",
  width: "100%",
  minHeight: vars.control.sm,
  padding: "0 10px",
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: vars.color.ink,
  font: "inherit",
  fontSize: 14,
  textAlign: "left",
  textDecoration: "none",
  cursor: "pointer",
  selectors: {
    "&:hover, &:focus-visible": {
      background: vars.color.soft,
    },
  },
});

export const menuItemDanger = style([
  menuItem,
  {
    color: vars.color.danger,
    selectors: {
      "&:hover, &:focus-visible": {
        background: vars.color.dangerSoft,
      },
    },
  },
]);

/* Sections */

export const section = style({
  marginTop: vars.space.xl,
});

export const sectionTitle = style({
  margin: 0,
  fontSize: 22,
  lineHeight: 1.2,
});

export const sectionHint = style({
  margin: "6px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const description = style({
  margin: "12px 0 0",
  color: vars.color.ink,
  lineHeight: 1.65,
  whiteSpace: "pre-line",
});

export const dangerNotice = style({
  marginTop: vars.space.lg,
  padding: "13px 15px",
  borderLeft: `3px solid ${vars.color.danger}`,
  background: vars.color.dangerSoft,
});

export const moderation = style({
  marginTop: vars.space.xl,
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  fontSize: 14,
  lineHeight: 1.55,
});

globalStyle(`${moderation} h2`, {
  margin: "0 0 8px",
  fontSize: 16,
});
globalStyle(`${moderation} p`, {
  margin: "6px 0 0",
  color: vars.color.muted,
  whiteSpace: "pre-line",
});

/* Needs */

export const needsFieldset = style({
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
});

export const needGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 220px), 1fr))",
  gap: 10,
  marginTop: vars.space.md,
});

export const needCard = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "36px minmax(0, 1fr)",
  gap: 12,
  alignItems: "start",
  padding: 14,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 12,
  background: vars.color.white,
});

export const needCardSelectable = style([
  needCard,
  {
    cursor: "pointer",
    transition: "border-color 120ms ease, background-color 120ms ease",
    selectors: {
      "&:hover": {
        borderColor: vars.color.ink,
      },
      "&:has(input:checked)": {
        borderColor: vars.color.accent,
        background: vars.color.accentSoft,
        boxShadow: `inset 0 0 0 1px ${vars.color.accent}`,
      },
      "&:has(input:focus-visible)": {
        outline: `2px solid ${vars.color.ink}`,
        outlineOffset: 2,
      },
    },
  },
]);

export const needCardCurrent = style([
  needCard,
  {
    borderColor: vars.color.accent,
    background: vars.color.accentSoft,
  },
]);

export const needRadio = style({
  position: "absolute",
  width: 1,
  height: 1,
  margin: 0,
  opacity: 0,
});

export const needIcon = style({
  display: "grid",
  width: 36,
  height: 36,
  placeItems: "center",
  borderRadius: vars.radius.control,
  background: vars.color.soft,
  color: vars.color.ink,
  selectors: {
    [`${needCardCurrent} &, ${needCardSelectable}:has(input:checked) &`]: {
      background: vars.color.white,
      color: vars.color.accentStrong,
    },
  },
});

globalStyle(`${needIcon} svg`, {
  width: 18,
  height: 18,
});

export const needLabel = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 6,
  fontSize: 15,
  fontWeight: vars.font.strong,
  lineHeight: 1.3,
});

export const needDescription = style({
  display: "block",
  marginTop: 2,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.4,
});

export const youTag = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 20,
  padding: "0 7px",
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  color: vars.color.white,
  fontSize: 11,
  fontWeight: vars.font.strong,
});

export const otherWays = style({
  marginTop: 12,
});

globalStyle(`${otherWays} > summary`, {
  width: "fit-content",
  color: vars.color.muted,
  fontSize: 14,
  cursor: "pointer",
});
globalStyle(`${otherWays} > summary:hover`, {
  color: vars.color.ink,
});

/* Confirm step: shown once a need is selected, without needing JavaScript. */

export const joinForm = style({});

export const confirmStep = style({
  display: "none",
  gap: 14,
  marginTop: vars.space.md,
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
  selectors: {
    [`${joinForm}:has(input[name="participationType"]:checked) &`]: {
      display: "grid",
    },
  },
});

export const pickHint = style({
  selectors: {
    [`${joinForm}:has(input[name="participationType"]:checked) &`]: {
      display: "none",
    },
  },
});

export const field = style({
  display: "grid",
  gap: 6,
});

globalStyle(`${field} label`, {
  fontSize: 14,
  fontWeight: vars.font.label,
});
globalStyle(`${field} textarea`, {
  width: "100%",
  minHeight: 76,
  padding: 12,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  resize: "vertical",
  boxSizing: "border-box",
});

export const check = style({
  display: "grid",
  gridTemplateColumns: "16px minmax(0, 1fr)",
  gap: 10,
  alignItems: "start",
  fontSize: 14,
  lineHeight: 1.45,
});

globalStyle(`${check} input`, {
  width: 16,
  height: 16,
  margin: "2px 0 0",
});

export const finePrint = style({
  display: "block",
  marginTop: 2,
  color: vars.color.muted,
  fontSize: 13,
});

export const buttonRow = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: vars.space.sm,
});

export const membership = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "10px 16px",
  marginTop: vars.space.md,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

globalStyle(`${membership} p`, {
  margin: 0,
});
globalStyle(`${membership} strong`, {
  color: vars.color.ink,
});

/* Who joined */

export const joined = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px 12px",
  marginTop: vars.space.lg,
  paddingTop: vars.space.md,
  borderTop: `1px solid ${vars.color.line}`,
});

export const avatarStack = style({
  display: "flex",
  paddingLeft: 8,
});

export const avatar = style({
  display: "grid",
  width: 34,
  height: 34,
  flex: "0 0 34px",
  marginLeft: -8,
  placeItems: "center",
  border: `2px solid ${vars.color.paper}`,
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  color: vars.color.white,
  fontSize: 12,
  fontWeight: 800,
  overflow: "hidden",
  boxSizing: "border-box",
});

globalStyle(`${avatar} img`, {
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

/** Hidden joiners keep the count honest without revealing who they are. */
export const avatarHidden = style([
  avatar,
  {
    background: vars.color.muted,
    filter: "blur(3px)",
    userSelect: "none",
    selectors: {
      "&:nth-child(2n)": {
        background: vars.color.accent,
      },
    },
  },
]);

export const joinedText = style({
  margin: 0,
  fontSize: 14,
  lineHeight: 1.45,
});

globalStyle(`${joinedText} span`, {
  color: vars.color.muted,
});

export const joinedList = style({
  flexBasis: "100%",
});

globalStyle(`${joinedList} > summary`, {
  width: "fit-content",
  color: vars.color.muted,
  fontSize: 14,
  cursor: "pointer",
});
globalStyle(`${joinedList} ul`, {
  display: "grid",
  gap: 14,
  margin: "14px 0 0",
  padding: 0,
  listStyle: "none",
});
globalStyle(`${joinedList} li`, {
  display: "grid",
  gridTemplateColumns: "34px minmax(0, 1fr)",
  gap: 10,
  alignItems: "start",
  fontSize: 14,
  lineHeight: 1.45,
});
globalStyle(`${joinedList} li ${avatar}`, {
  marginLeft: 0,
});
globalStyle(`${joinedList} li p`, {
  margin: "2px 0 0",
  color: vars.color.muted,
  whiteSpace: "pre-line",
});

/* Timeline */

export const composer = style({
  display: "grid",
  gap: 12,
  marginTop: vars.space.md,
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
});

export const emptyTimeline = style({
  margin: `${vars.space.md} 0 0`,
  padding: vars.space.lg,
  borderRadius: 12,
  background: vars.color.soft,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const timeline = style({
  display: "grid",
  gap: vars.space.lg,
  margin: `${vars.space.lg} 0 0`,
  padding: 0,
  listStyle: "none",
});

export const thread = style({
  display: "grid",
  gap: 12,
});

export const update = style({
  padding: vars.space.md,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 12,
  background: vars.color.white,
});

export const entryMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "4px 8px",
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${entryMeta} strong`, {
  color: vars.color.ink,
});

export const updateBadge = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 20,
  padding: "0 7px",
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
  fontSize: 11,
  fontWeight: vars.font.strong,
});

export const entryBody = style({
  margin: "8px 0 0",
  lineHeight: 1.6,
  whiteSpace: "pre-line",
});

export const replies = style({
  display: "grid",
  gap: 14,
  margin: `0 0 0 ${vars.space.md}`,
  padding: `2px 0 2px ${vars.space.md}`,
  borderLeft: `2px solid ${vars.color.line}`,
  listStyle: "none",
});

globalStyle(`${replies} ${entryBody}`, {
  margin: "4px 0 0",
  fontSize: 15,
});

export const replyHint = style({
  margin: `${vars.space.md} 0 0`,
  color: vars.color.muted,
  fontSize: 14,
});

export const replyBox = style({
  marginLeft: vars.space.md,
  paddingLeft: vars.space.md,
  borderLeft: `2px solid ${vars.color.line}`,
});

globalStyle(`${replyBox} > summary`, {
  display: "inline-flex",
  alignItems: "center",
  minHeight: vars.control.sm,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  fontSize: 13,
  fontWeight: vars.font.label,
  listStyle: "none",
  cursor: "pointer",
});
globalStyle(`${replyBox} > summary::-webkit-details-marker`, {
  display: "none",
});
globalStyle(`${replyBox}[open] > summary`, {
  display: "none",
});
globalStyle(`${replyBox} ${composer}`, {
  marginTop: 0,
});
