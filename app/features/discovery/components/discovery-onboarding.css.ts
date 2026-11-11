import { globalStyle, keyframes, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

const riseIn = keyframes({
  from: {
    opacity: 0,
    transform: "translateY(12px) scale(.985)",
  },
  to: {
    opacity: 1,
    transform: "translateY(0) scale(1)",
  },
});

const copyIn = keyframes({
  from: {
    opacity: 0,
    transform: "translateY(8px)",
  },
  to: {
    opacity: 1,
    transform: "translateY(0)",
  },
});

const float = keyframes({
  "0%, 100%": {
    transform: "translateY(0)",
  },
  "50%": {
    transform: "translateY(-7px)",
  },
});

const linkFlow = keyframes({
  to: {
    strokeDashoffset: -20,
  },
});

const pulse = keyframes({
  "0%, 100%": {
    opacity: 0.55,
    transform: "scale(.88)",
  },
  "50%": {
    opacity: 1,
    transform: "scale(1.08)",
  },
});

export const dialog = style({
  width: "min(940px, calc(100vw - 48px))",
  maxWidth: "none",
  padding: 0,
  border: 0,
  borderRadius: 24,
  background: vars.color.paper,
  color: vars.color.ink,
  boxShadow: "0 30px 90px rgba(24, 24, 24, .28)",
  overflow: "hidden",
  zIndex: zIndex.onboarding,
  animation: `${riseIn} 260ms cubic-bezier(.2,.8,.2,1) both`,
  selectors: {
    "&::backdrop": {
      background: `color-mix(in srgb, ${vars.color.ink} 58%, transparent)`,
      backdropFilter: "blur(5px)",
    },
  },
  "@media": {
    "screen and (max-width: 700px)": {
      width: "calc(100vw - 24px)",
      maxHeight: "calc(100svh - 24px)",
      margin: "auto 12px 12px",
      borderRadius: "22px 22px 16px 16px",
      overflowY: "auto",
    },
    "(prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },
});

export const dialogGrid = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.1fr) minmax(330px, .9fr)",
  minHeight: 540,
  "@media": {
    "screen and (max-width: 700px)": {
      gridTemplateColumns: "1fr",
      minHeight: 0,
    },
  },
});

export const illustration = style({
  position: "relative",
  display: "grid",
  alignContent: "space-between",
  minWidth: 0,
  padding: "26px 28px 20px",
  background: `linear-gradient(145deg, ${vars.color.soft} 0%, ${vars.color.accentSoft} 100%)`,
  overflow: "hidden",
  selectors: {
    "&[data-step='1']": {
      background: `linear-gradient(145deg, ${vars.color.accentSoft} 0%, ${vars.color.soft} 100%)`,
    },
    "&[data-step='2']": {
      background: `linear-gradient(145deg, ${vars.color.soft} 0%, color-mix(in srgb, ${vars.color.accent} 22%, ${vars.color.soft}) 100%)`,
    },
  },
  "@media": {
    "screen and (max-width: 700px)": {
      minHeight: 235,
      padding: "18px 18px 10px",
    },
  },
});

globalStyle(`${illustration}::after`, {
  content: "''",
  position: "absolute",
  width: 180,
  height: 180,
  right: -70,
  bottom: -90,
  border: "1px solid rgba(255,255,255,.45)",
  borderRadius: "50%",
  boxShadow: "0 0 0 30px rgba(255,255,255,.09), 0 0 0 60px rgba(255,255,255,.06)",
});

export const brandMark = style({
  position: "relative",
  zIndex: 3,
  display: "inline-flex",
  width: "max-content",
  alignItems: "center",
  gap: 8,
  padding: "7px 11px",
  border: "1px solid rgba(24, 24, 24, .1)",
  borderRadius: vars.radius.round,
  background: `color-mix(in srgb, ${vars.color.paper} 72%, transparent)`,
  backdropFilter: "blur(8px)",
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".02em",
});

export const brandDot = style({
  width: 8,
  height: 8,
  borderRadius: vars.radius.round,
  background: vars.color.accent,
  boxShadow: `0 0 0 4px color-mix(in srgb, ${vars.color.accent} 13%, transparent)`,
});

export const illustrationSvg = style({
  position: "relative",
  zIndex: 1,
  display: "block",
  width: "100%",
  height: "auto",
  filter: "drop-shadow(0 18px 24px rgba(24, 24, 24,.1))",
  "@media": {
    "screen and (max-width: 700px)": {
      position: "absolute",
      width: 300,
      right: -6,
      bottom: -8,
    },
  },
});

export const illustrationCaption = style({
  position: "relative",
  zIndex: 2,
  width: "max-content",
  margin: 0,
  padding: "7px 10px",
  borderRadius: vars.radius.round,
  background: `color-mix(in srgb, ${vars.color.ink} 78%, transparent)`,
  color: vars.color.white,
  fontSize: 11,
  fontWeight: 650,
  letterSpacing: ".01em",
  backdropFilter: "blur(6px)",
});

export const content = style({
  display: "flex",
  minWidth: 0,
  flexDirection: "column",
  padding: "24px 28px 28px",
  "@media": {
    "screen and (max-width: 700px)": {
      padding: "18px 20px 20px",
    },
  },
});

export const topRow = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
});

export const progressLabel = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const progress = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 6,
  marginTop: 16,
});

const progressSegment = style({
  height: 3,
  borderRadius: vars.radius.round,
  transition: "background 180ms ease",
});

export const progressActive = style([
  progressSegment,
  {
    background: vars.color.accent,
  },
]);

export const progressInactive = style([
  progressSegment,
  {
    background: vars.color.lineStrong,
  },
]);

export const copy = style({
  display: "grid",
  alignContent: "center",
  flex: 1,
  padding: "44px 0 36px",
  animation: `${copyIn} 220ms ease both`,
  "@media": {
    "screen and (max-width: 700px)": {
      padding: "28px 0 26px",
    },
    "(prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },
});

export const eyebrow = style({
  margin: "0 0 12px",
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".06em",
  textTransform: "uppercase",
});

globalStyle(`${copy} h2`, {
  maxWidth: 360,
  margin: 0,
  color: vars.color.ink,
  fontSize: 34,
  fontWeight: 780,
  letterSpacing: 0,
  lineHeight: 1.06,
});

globalStyle(`${copy} > p:last-child`, {
  maxWidth: 390,
  margin: "18px 0 0",
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.62,
});

export const actions = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  gap: 8,
  "@media": {
    "screen and (max-width: 420px)": {
      alignItems: "stretch",
    },
  },
});

export const stepActions = style({
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: 8,
});

export const overlayRing = style({
  fill: `color-mix(in srgb, ${vars.color.white} 8%, transparent)`,
  stroke: vars.color.white,
  strokeWidth: 3,
});

export const overlayLink = style({
  fill: "none",
  stroke: vars.color.accent,
  strokeWidth: 3,
  strokeDasharray: "2 8",
  strokeLinecap: "round",
  animation: `${linkFlow} 1400ms linear infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },
});

export const overlayHouse = style({
  fill: "none",
  stroke: vars.color.accent,
  strokeWidth: 4,
  strokeDasharray: "12 10",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  opacity: 0.85,
});

export const overlayHubHalo = style({
  fill: "none",
  stroke: vars.color.accent,
  strokeWidth: 2,
  transformBox: "fill-box",
  transformOrigin: "center",
  animation: `${pulse} 1600ms ease-in-out infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },
});

export const overlayBadge = style({
  filter: "drop-shadow(0 6px 10px rgba(24, 24, 24, .18))",
  animation: `${float} 2200ms ease-in-out infinite`,
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      animation: "none",
    },
  },
});
