import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const bar = style({
  position: "sticky",
  bottom: 12,
  zIndex: zIndex.stickyBar,
  display: "grid",
  gap: 8,
  marginTop: 24,
  padding: "10px 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 14,
  background: vars.color.white,
  boxShadow: `0 8px 24px color-mix(in srgb, ${vars.color.ink} 14%, transparent)`,
});

export const toggle = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  width: "100%",
  padding: 0,
  border: 0,
  background: "none",
  color: vars.color.ink,
  font: "inherit",
  fontSize: 14,
  textAlign: "left",
  cursor: "pointer",
});

export const title = style({
  fontWeight: vars.font.strong,
  "@media": {
    "screen and (max-width: 560px)": {
      display: "none",
    },
  },
});

export const percent = style({
  fontWeight: vars.font.strong,
});

export const next = style({
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "@media": {
    "screen and (max-width: 760px)": {
      display: "none",
    },
  },
});

export const chevron = style({
  color: vars.color.muted,
  transition: "transform 160ms ease",
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      transition: "none",
    },
  },
});

export const chevronOpen = style({
  transform: "rotate(180deg)",
});

export const track = style({
  display: "block",
  flex: "1 1 60px",
  minWidth: 60,
  height: 6,
  overflow: "hidden",
  borderRadius: vars.radius.round,
  background: vars.color.soft,
});

export const fill = style({
  display: "block",
  height: "100%",
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  transition: "width 240ms ease",
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      transition: "none",
    },
  },
});

export const fillComplete = style({
  background: vars.color.positive,
});

export const list = style({
  display: "grid",
  gap: 2,
  maxHeight: "40vh",
  margin: 0,
  padding: "4px 0 0",
  overflowY: "auto",
  listStyle: "none",
});

export const item = style({
  display: "grid",
  gridTemplateColumns: "18px 1fr auto",
  alignItems: "center",
  gap: 10,
  padding: "6px 8px",
  borderRadius: vars.radius.control,
  color: vars.color.ink,
  fontSize: 14,
  textDecoration: "none",
});

export const itemTodo = style({
  selectors: {
    "a&:hover": {
      background: vars.color.soft,
    },
  },
});

export const itemNext = style({
  background: vars.color.accentSoft,
});

export const check = style({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 18,
  height: 18,
  border: `2px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  fontSize: 11,
  fontWeight: vars.font.strong,
  lineHeight: 1,
});

export const checkDone = style({
  borderColor: vars.color.positive,
  background: vars.color.positive,
  color: vars.color.white,
});

export const itemLabel = style({
  fontWeight: vars.font.label,
});

export const itemLabelDone = style({
  color: vars.color.muted,
  textDecoration: "line-through",
});

export const importantChip = style({
  padding: "2px 8px",
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.accentStrong,
  fontSize: 11,
  fontWeight: vars.font.strong,
  letterSpacing: ".04em",
  textTransform: "uppercase",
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

export const badge = style({
  display: "grid",
  gap: 6,
  minWidth: 0,
});

export const badgeRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
  fontSize: 13,
  fontWeight: vars.font.label,
});

export const badgeNext = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
});
