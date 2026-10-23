import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const groups = style({
  display: "grid",
  gap: 12,
});

export const group = style({
  position: "relative",
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
});

export const relationshipType = style({
  padding: "6px 9px",
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 9%, transparent)`,
  color: vars.color.info,
  fontSize: 12,
  fontWeight: 750,
  lineHeight: 1,
});

globalStyle(`${group} ul`, {
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

globalStyle(`${group} li`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
});

globalStyle(`${group} li + li::before`, {
  content: "",
  display: "block",
  width: 4,
  height: 4,
  borderRadius: vars.radius.round,
  background: vars.color.lineStrong,
});

globalStyle(`${group} a`, {
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 650,
  lineHeight: 1.35,
  textDecorationColor: `color-mix(in srgb, ${vars.color.ink} 28%, transparent)`,
  textUnderlineOffset: 3,
});

export const morePopover = style({
  position: "relative",
});

globalStyle(`${morePopover} summary`, {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 34,
  height: 28,
  padding: "0 9px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 750,
  lineHeight: 1,
  listStyle: "none",
});

globalStyle(`${morePopover} summary::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${morePopover} div`, {
  position: "absolute",
  right: 0,
  top: "calc(100% + 8px)",
  zIndex: 4,
  width: "min(260px, calc(100vw - 48px))",
  padding: 12,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
});

globalStyle(`${morePopover} div ul`, {
  display: "grid",
  gap: 10,
});

globalStyle(`${morePopover} div li + li`, {
  paddingTop: 10,
  borderTop: `1px solid ${vars.color.line}`,
});

globalStyle(`${morePopover} div li + li::before`, {
  display: "none",
});
