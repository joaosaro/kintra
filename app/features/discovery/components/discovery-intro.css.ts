import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const intro = style({
  display: "grid",
  gap: 12,
  padding: "18px 28px 14px",
  "@media": {
    "screen and (max-width: 620px)": {
      padding: "14px 16px 12px",
    },
  },
});

globalStyle(`${intro} h1`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 22,
  lineHeight: 1.18,
  fontWeight: 750,
});

globalStyle(`${intro} p`, {
  margin: "5px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const headingCopy = style({
  display: "grid",
  gap: 2,
});

export const introTopRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  "@media": {
    "screen and (max-width: 480px)": {
      alignItems: "stretch",
      flexDirection: "column",
    },
  },
});

export const introActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 4,
});

globalStyle(`${introActions} > *`, {
  whiteSpace: "nowrap",
});

export const trustLine = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 7,
});

globalStyle(`${trustLine} svg`, {
  width: 15,
  height: 15,
  flex: "0 0 15px",
  marginTop: 2,
  color: vars.color.accent,
});

const pinPulse = keyframes({
  "0%, 100%": {
    opacity: 0.45,
    transform: "translateY(0) scale(0.88)",
  },
  "45%": {
    opacity: 1,
    transform: "translateY(-4px) scale(1)",
  },
});

const routeDraw = keyframes({
  "0%": {
    transform: "scaleX(0.18)",
  },
  "55%, 100%": {
    transform: "scaleX(1)",
  },
});

export const contributeCallout = style({
  display: "grid",
  gridTemplateColumns: "56px minmax(0, 1fr) auto",
  alignItems: "center",
  gap: 12,
  margin: "0 28px 20px",
  padding: "12px 14px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.soft,
  boxShadow: "0 10px 26px rgba(24, 24, 24, 0.06)",
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "48px minmax(0, 1fr)",
      margin: "0 16px 14px",
      padding: "11px 12px",
    },
  },
});

globalStyle(`${contributeCallout} strong`, {
  display: "block",
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.25,
});

globalStyle(`${contributeCallout} p`, {
  margin: "3px 0 0",
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.35,
});

export const calloutMap = style({
  position: "relative",
  width: 48,
  height: 48,
  borderRadius: 8,
  background: vars.color.accentSoft,
  overflow: "hidden",
});

globalStyle(`${calloutMap}::before`, {
  content: "''",
  position: "absolute",
  inset: 9,
  borderTop: `1px solid ${vars.color.lineStrong}`,
  borderBottom: `1px solid ${vars.color.line}`,
  transform: "rotate(-18deg)",
});

const calloutPin = {
  position: "absolute",
  zIndex: 1,
  width: 10,
  height: 10,
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  boxShadow: `0 0 0 4px color-mix(in srgb, ${vars.color.accent} 12%, transparent)`,
  animation: `${pinPulse} 1800ms ease-in-out infinite`,
} as const;

export const calloutPinOne = style({
  ...calloutPin,
  top: 10,
  left: 10,
});

export const calloutPinTwo = style({
  ...calloutPin,
  right: 11,
  bottom: 12,
  animationDelay: "240ms",
  background: vars.color.info,
});

export const calloutPinThree = style({
  ...calloutPin,
  top: 12,
  right: 13,
  animationDelay: "480ms",
  background: vars.color.warning,
});

export const calloutRoute = style({
  position: "absolute",
  left: 14,
  right: 13,
  bottom: 18,
  height: 2,
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  opacity: 0.3,
  transformOrigin: "left center",
  animation: `${routeDraw} 1800ms ease-in-out infinite`,
});
