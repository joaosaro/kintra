import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: `radial-gradient(circle at top left, ${vars.color.accentSoft}, transparent 30%), linear-gradient(180deg, ${vars.color.soft} 0%, ${vars.color.paper} 100%)`,
});

export const main = style({
  width: "min(100% - 36px, 840px)",
  margin: "0 auto",
  padding: "clamp(64px, 9vw, 120px) 0 100px",
});

export const intro = style({
  marginBottom: "clamp(28px, 5vw, 44px)",
  display: "grid",
  gap: 16,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.accent,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".14em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(42px, 7vw, 72px)",
  fontWeight: 500,
  letterSpacing: "-.045em",
  lineHeight: 0.96,
  color: vars.color.ink,
});

export const description = style({
  margin: 0,
  maxWidth: 620,
  color: vars.color.muted,
  fontSize: "clamp(17px, 2vw, 20px)",
  lineHeight: 1.65,
});

export const alerts = style({
  display: "grid",
  gap: 12,
  marginBottom: 22,
});

export const visualIntro = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.08fr) minmax(280px, 0.92fr)",
  gap: "clamp(24px, 5vw, 48px)",
  alignItems: "center",
  marginBottom: "clamp(24px, 5vw, 40px)",
  padding: "clamp(20px, 4vw, 36px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 74%, transparent)`,
  boxShadow: "0 18px 45px rgba(24, 24, 24, 0.08)",
  "@media": {
    "(max-width: 760px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const visualCopy = style({
  display: "grid",
  gap: 16,
});

export const kicker = style({
  margin: 0,
  color: vars.color.info,
  fontSize: 13,
  fontWeight: vars.font.strong,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

export const visualTitle = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: 40,
  fontWeight: 560,
  letterSpacing: 0,
  lineHeight: 1.05,
  "@media": {
    "(max-width: 560px)": {
      fontSize: 30,
    },
  },
});

export const visualText = style({
  margin: 0,
  maxWidth: 560,
  color: vars.color.muted,
  fontSize: 18,
  lineHeight: 1.7,
  "@media": {
    "(max-width: 560px)": {
      fontSize: 16,
    },
  },
});

export const whatSection = style({
  display: "grid",
  gap: "clamp(28px, 5vw, 44px)",
});

export const whatIntro = style({
  display: "grid",
  gap: 16,
  maxWidth: 720,
  padding: "clamp(20px, 4vw, 30px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
});

export const sectionTitle = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(30px, 4vw, 42px)",
  fontWeight: 560,
  letterSpacing: 0,
  lineHeight: 1.08,
});

export const mapPreview = style({
  position: "relative",
  minHeight: 300,
  aspectRatio: "1 / 0.92",
  overflow: "hidden",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: `linear-gradient(160deg, ${vars.color.paper} 0%, ${vars.color.soft} 58%, ${vars.color.accentSoft} 100%)`,
  "@media": {
    "(max-width: 760px)": {
      minHeight: 260,
      aspectRatio: "1.18 / 1",
    },
  },
});

export const previewToolbar = style({
  position: "absolute",
  top: 16,
  left: 16,
  right: 16,
  zIndex: 2,
  display: "grid",
  gridTemplateColumns: "1fr 44px 44px",
  gap: 8,
});

export const previewToolbarItem = style({
  height: 34,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.white} 88%, transparent)`,
  boxShadow: "0 8px 18px rgba(24, 24, 24, 0.08)",
});

export const previewMap = style({
  position: "absolute",
  inset: 0,
  backgroundImage:
    "linear-gradient(rgba(24, 24, 24, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(24, 24, 24, 0.06) 1px, transparent 1px)",
  backgroundSize: "46px 46px",
});

export const routeLine = style({
  position: "absolute",
  left: "18%",
  top: "31%",
  width: "68%",
  height: "42%",
  borderTop: `3px solid color-mix(in srgb, ${vars.color.accent} 38%, transparent)`,
  borderRight: `3px solid color-mix(in srgb, ${vars.color.accent} 38%, transparent)`,
  borderRadius: "0 80px 0 0",
  transform: "rotate(-7deg)",
});

export const pin = style({
  position: "absolute",
  width: 24,
  height: 24,
  borderRadius: "50% 50% 50% 4px",
  border: "3px solid rgba(255, 255, 255, 0.92)",
  background: vars.color.accent,
  boxShadow: "0 10px 22px rgba(24, 24, 24, 0.18)",
  transform: "rotate(-45deg)",
  selectors: {
    "&::after": {
      content: "",
      position: "absolute",
      inset: 5,
      borderRadius: "50%",
      background: vars.color.white,
    },
  },
});

export const pinOne = style({
  left: "28%",
  top: "36%",
});

export const pinTwo = style({
  right: "22%",
  top: "48%",
  background: vars.color.info,
});

export const pinThree = style({
  left: "48%",
  bottom: "22%",
  background: vars.color.warning,
});

export const previewCard = style({
  position: "absolute",
  left: 18,
  right: 18,
  bottom: 18,
  zIndex: 2,
  display: "grid",
  gridTemplateColumns: "48px 1fr",
  gap: 12,
  alignItems: "center",
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 90%, transparent)`,
  boxShadow: vars.shadow.floating,
});

export const previewMark = style({
  width: 48,
  height: 48,
  borderRadius: 8,
  background: `linear-gradient(135deg, ${vars.color.accent}, ${vars.color.accentStrong})`,
});

export const previewLines = style({
  display: "grid",
  gap: 9,
});

export const previewLineStrong = style({
  width: "76%",
  height: 10,
  borderRadius: vars.radius.round,
  background: `color-mix(in srgb, ${vars.color.ink} 28%, transparent)`,
});

export const previewLineMuted = style({
  width: "52%",
  height: 10,
  borderRadius: vars.radius.round,
  background: `color-mix(in srgb, ${vars.color.ink} 14%, transparent)`,
});

export const steps = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: 14,
  "@media": {
    "(max-width: 760px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const step = style({
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  gridTemplateRows: "auto auto 1fr",
  columnGap: 12,
  rowGap: 10,
  minHeight: 188,
  padding: 18,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 68%, transparent)`,
});

export const stepNumber = style({
  gridColumn: "1 / 2",
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: vars.font.strong,
  letterSpacing: ".1em",
});

export const stepIcon = style({
  gridColumn: "2 / 3",
  justifySelf: "end",
  width: 22,
  height: 22,
  color: vars.color.accent,
});

export const stepTitle = style({
  gridColumn: "1 / -1",
  margin: 0,
  color: vars.color.ink,
  fontSize: 21,
  fontWeight: 650,
  lineHeight: 1.2,
  "@media": {
    "(max-width: 560px)": {
      fontSize: 18,
    },
  },
});

export const stepBody = style({
  gridColumn: "1 / -1",
  margin: 0,
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.6,
});

export const faqSection = style({
  display: "grid",
  gap: 24,
});

export const joinSection = style({
  display: "grid",
  gap: "clamp(24px, 5vw, 40px)",
});

export const joinIntro = style({
  display: "grid",
  gap: 16,
  maxWidth: 720,
});

export const joinGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
  gap: 14,
});

export const joinRole = style({
  display: "grid",
  gap: 10,
  padding: 18,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 68%, transparent)`,
});

globalStyle(`${joinRole} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 18,
  fontWeight: 650,
  lineHeight: 1.2,
});

globalStyle(`${joinRole} p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.6,
});

export const joinActions = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.1fr) minmax(260px, 0.9fr)",
  gap: 16,
  "@media": {
    "(max-width: 760px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const joinCard = style({
  display: "grid",
  alignContent: "start",
  gap: 14,
  padding: "clamp(20px, 4vw, 28px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 76%, transparent)`,
});

globalStyle(`${joinCard} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 22,
  fontWeight: 650,
  lineHeight: 1.2,
});

globalStyle(`${joinCard} p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.6,
});

export const joinForm = style({
  display: "grid",
  gap: 16,
});

export const checkboxGroup = style({
  display: "grid",
  gap: 10,
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: 0,
});

globalStyle(`${checkboxGroup} legend`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const fieldHint = style({
  margin: "-2px 0 2px",
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const checkboxLabel = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  color: vars.color.ink,
  fontSize: 15,
  fontWeight: 650,
});

export const messageField = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${messageField} span`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

globalStyle(`${messageField} input, ${messageField} textarea, ${messageField} select`, {
  width: "100%",
  padding: 12,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  lineHeight: 1.5,
});

globalStyle(`${messageField} textarea`, {
  resize: "vertical",
});

export const slackCard = style({
  gap: 12,
});

export const slackHeading = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
});

export const slackActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  marginTop: 4,
});

export const honeypot = style({
  position: "absolute",
  left: "-100vw",
  width: 1,
  height: 1,
  overflow: "hidden",
});

export const betaNote = style({
  margin: 0,
  maxWidth: 720,
  padding: "14px 16px",
  borderRadius: 16,
  background: `color-mix(in srgb, ${vars.color.accent} 8%, transparent)`,
  border: `1px solid ${vars.color.line}`,
  color: vars.color.ink,
  fontSize: 14,
  lineHeight: 1.6,
});

export const faqList = style({
  display: "grid",
  gap: 18,
});

export const faqItem = style({
  background: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  padding: "24px clamp(20px, 3vw, 30px)",
  backdropFilter: "blur(6px)",
  display: "grid",
  gap: 14,
});

export const question = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(24px, 3.2vw, 32px)",
  fontWeight: 550,
  lineHeight: 1.1,
});

export const answer = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(16px, 1.8vw, 18px)",
  lineHeight: 1.75,
});

export const manifestoSection = style({
  maxWidth: 720,
});

export const body = style({
  display: "grid",
  gap: "clamp(20px, 3vw, 32px)",
});

export const para = style({
  margin: 0,
  fontSize: "clamp(17px, 2vw, 20px)",
  lineHeight: 1.72,
  color: vars.color.ink,
});

export const closing = style({
  margin: "clamp(12px, 2vw, 24px) 0 0",
  fontSize: "clamp(20px, 2.6vw, 26px)",
  fontWeight: 500,
  lineHeight: 1.4,
  letterSpacing: "-.02em",
  color: vars.color.ink,
});

export const footer = style({
  marginTop: "clamp(48px, 7vw, 80px)",
  paddingTop: 24,
  borderTop: `1px solid ${vars.color.line}`,
});

export const notice = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.6,
  fontStyle: "italic",
});

export const teamSection = style({
  display: "grid",
  gap: 18,
  paddingTop: "clamp(28px, 5vw, 44px)",
  borderTop: `1px solid ${vars.color.line}`,
});

export const teamIntro = style({
  display: "grid",
  gap: 12,
  maxWidth: 680,
});

export const teamCard = style({
  display: "grid",
  gridTemplateColumns: "128px minmax(0, 1fr)",
  gap: 22,
  alignItems: "start",
  padding: "clamp(20px, 4vw, 28px)",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `color-mix(in srgb, ${vars.color.white} 74%, transparent)`,
  boxShadow: "0 16px 34px rgba(24, 24, 24, 0.07)",
  "@media": {
    "(max-width: 560px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const teamPhoto = style({
  display: "block",
  width: 128,
  height: 128,
  borderRadius: 8,
  border: `1px solid ${vars.color.lineStrong}`,
  objectFit: "cover",
  objectPosition: "50% 32%",
  boxShadow: "0 12px 28px rgba(24, 24, 24, 0.14)",
});

export const teamBio = style({
  display: "grid",
  gap: 14,
  minWidth: 0,
});

export const teamName = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(24px, 3vw, 30px)",
  fontWeight: 650,
  letterSpacing: 0,
  lineHeight: 1.1,
});

export const teamRole = style({
  margin: "6px 0 0",
  color: vars.color.info,
  fontSize: 14,
  fontWeight: vars.font.strong,
  lineHeight: 1.35,
});

export const teamDescription = style({
  margin: 0,
  maxWidth: 660,
  color: vars.color.ink,
  fontSize: 16,
  lineHeight: 1.7,
});

export const teamMetaList = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

globalStyle(`${teamMetaList} li`, {
  padding: "7px 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.paper} 86%, transparent)`,
  color: vars.color.muted,
  fontSize: 13,
  fontWeight: vars.font.strong,
  lineHeight: 1,
});

export const teamConnections = style({
  display: "grid",
  gap: 10,
  marginTop: 4,
});

globalStyle(`${teamConnections} h4`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 15,
  fontWeight: 750,
  lineHeight: 1.2,
});

globalStyle(`${teamConnections} p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.55,
});

export const teamConnectionGroups = style({
  display: "grid",
  gap: 12,
});

export const teamConnectionGroup = style({
  position: "relative",
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
});

export const teamConnectionType = style({
  padding: "6px 9px",
  borderRadius: vars.radius.control,
  background: `color-mix(in srgb, ${vars.color.accent} 9%, transparent)`,
  color: vars.color.info,
  fontSize: 12,
  fontWeight: 750,
  lineHeight: 1,
});

globalStyle(`${teamConnectionGroup} ul`, {
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

globalStyle(`${teamConnectionGroup} li`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
});

globalStyle(`${teamConnectionGroup} li + li::before`, {
  content: "",
  display: "block",
  width: 4,
  height: 4,
  borderRadius: vars.radius.round,
  background: vars.color.lineStrong,
});

globalStyle(`${teamConnectionGroup} a`, {
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 650,
  lineHeight: 1.35,
  textDecorationColor: `color-mix(in srgb, ${vars.color.ink} 28%, transparent)`,
  textUnderlineOffset: 3,
});

export const teamConnectionsPopover = style({
  position: "relative",
});

globalStyle(`${teamConnectionsPopover} summary`, {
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

globalStyle(`${teamConnectionsPopover} summary::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${teamConnectionsPopover} div`, {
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

globalStyle(`${teamConnectionsPopover} div ul`, {
  display: "grid",
  gap: 10,
});

globalStyle(`${teamConnectionsPopover} div li + li`, {
  paddingTop: 10,
  borderTop: `1px solid ${vars.color.line}`,
});

globalStyle(`${teamConnectionsPopover} div li + li::before`, {
  display: "none",
});

export const joinBanner = style({
  position: "relative",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(240px, 320px)",
  gap: "clamp(22px, 5vw, 44px)",
  alignItems: "center",
  marginTop: "clamp(28px, 5vw, 44px)",
  padding: "clamp(22px, 5vw, 36px)",
  overflow: "hidden",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: `linear-gradient(160deg, color-mix(in srgb, ${vars.color.white} 88%, transparent), ${vars.color.accentSoft})`,
  boxShadow: "0 18px 42px rgba(24, 24, 24, 0.08)",
  "@media": {
    "(max-width: 720px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

// Full-width ink strip: contrasts with the paper page above and the soft footer below.
export const joinBand = style({
  background: vars.color.ink,
  color: vars.color.white,
});

export const joinBandInner = style({
  padding: "clamp(32px, 5vw, 48px) clamp(18px, 4vw, 36px)",
});

export const joinBandCopy = style({
  display: "grid",
  gap: 10,
  maxWidth: 620,
});

export const joinBandAction = style({
  justifySelf: "start",
  marginTop: 8,
});

export const joinBandKicker = style([kicker, { color: vars.color.accent }]);

export const joinBandTitle = style({
  margin: 0,
  color: vars.color.white,
  fontSize: "clamp(24px, 3vw, 32px)",
  fontWeight: 650,
  lineHeight: 1.1,
});

export const joinBandText = style({
  margin: 0,
  color: `color-mix(in srgb, ${vars.color.white} 72%, transparent)`,
  fontSize: 15,
  lineHeight: 1.6,
});

export const joinBannerCopy = style({
  position: "relative",
  zIndex: 1,
  display: "grid",
  justifyItems: "start",
  gap: 14,
  maxWidth: 520,
});

export const joinBannerTitle = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(28px, 4vw, 42px)",
  fontWeight: 650,
  letterSpacing: 0,
  lineHeight: 1.08,
});

export const joinBannerText = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 16,
  lineHeight: 1.65,
});

export const joinBannerIllustration = style({
  position: "relative",
  minHeight: 220,
  "@media": {
    "(max-width: 720px)": {
      minHeight: 170,
    },
  },
});

export const joinBannerMap = style({
  position: "absolute",
  inset: "8px 0 0 24px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: `linear-gradient(rgba(24, 24, 24, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(24, 24, 24, 0.055) 1px, transparent 1px), color-mix(in srgb, ${vars.color.paper} 82%, transparent)`,
  backgroundSize: "30px 30px",
  boxShadow: "0 14px 34px rgba(24, 24, 24, 0.1)",
  transform: "rotate(1.5deg)",
});

export const joinBannerRoute = style({
  position: "absolute",
  left: "16%",
  top: "26%",
  width: "66%",
  height: "48%",
  borderTop: `3px solid ${vars.color.info}`,
  borderRight: `3px solid ${vars.color.info}`,
  borderRadius: "0 72px 0 0",
  opacity: 0.4,
});

const joinBannerNode = style({
  position: "absolute",
  width: 26,
  height: 26,
  border: "4px solid rgba(255, 255, 255, 0.92)",
  borderRadius: vars.radius.round,
  boxShadow: "0 8px 18px rgba(24, 24, 24, 0.16)",
});

export const joinBannerNodeOne = style([
  joinBannerNode,
  {
    left: "12%",
    top: "22%",
    background: vars.color.accent,
  },
]);

export const joinBannerNodeTwo = style([
  joinBannerNode,
  {
    right: "16%",
    top: "42%",
    background: vars.color.info,
  },
]);

export const joinBannerNodeThree = style([
  joinBannerNode,
  {
    left: "42%",
    bottom: "15%",
    background: vars.color.warning,
  },
]);

export const joinBannerPeople = style({
  position: "absolute",
  right: 14,
  bottom: 0,
  display: "flex",
  alignItems: "end",
  gap: 8,
});

const joinBannerPerson = style({
  width: 54,
  height: 74,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "28px 28px 8px 8px",
  background: vars.color.white,
  boxShadow: "0 12px 24px rgba(24, 24, 24, 0.12)",
  selectors: {
    "&::before": {
      content: "",
      position: "absolute",
      width: 26,
      height: 26,
      borderRadius: vars.radius.round,
      background: "currentColor",
      top: 9,
      left: "50%",
      transform: "translateX(-50%)",
    },
  },
});

export const joinBannerPersonOne = style([
  joinBannerPerson,
  {
    position: "relative",
    color: vars.color.accent,
  },
]);

export const joinBannerPersonTwo = style([
  joinBannerPerson,
  {
    position: "relative",
    width: 62,
    height: 92,
    color: vars.color.info,
  },
]);

export const joinBannerPersonThree = style([
  joinBannerPerson,
  {
    position: "relative",
    color: vars.color.warning,
  },
]);

export const transparencySection = style({
  display: "grid",
  gap: 24,
});

export const transparencyCard = style([
  faqItem,
  {
    gap: 20,
  },
]);

export const transparencyHeader = style({
  display: "grid",
  gap: 10,
});

export const transparencyMeta = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
});

export const criteriaList = style({
  display: "grid",
  gap: 14,
  margin: 0,
  paddingLeft: 24,
});

export const criterion = style({
  display: "grid",
  gap: 4,
  paddingLeft: 4,
  "::marker": {
    color: vars.color.info,
    fontWeight: vars.font.strong,
  },
});

export const criterionHeader = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 12,
});

export const criterionPoints = style({
  flexShrink: 0,
  color: vars.color.info,
  fontSize: 15,
  fontWeight: vars.font.strong,
  fontVariantNumeric: "tabular-nums",
});

export const criterionFields = style({
  display: "grid",
  margin: "6px 0 0",
  padding: 0,
  listStyle: "none",
});

export const criterionField = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 12,
  padding: "6px 0",
  borderTop: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  fontSize: 15,
});

export const criterionTitle = style({
  margin: 0,
  color: vars.color.ink,
  fontSize: 17,
  fontWeight: vars.font.label,
  lineHeight: 1.3,
});

export const criterionBody = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.6,
});

export const orderNotes = style({
  display: "grid",
  gap: 8,
  margin: 0,
  paddingLeft: 20,
  color: vars.color.muted,
  fontSize: 15,
  lineHeight: 1.6,
});

export const moneyTotals = style({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
  gap: 14,
  margin: 0,
});

export const moneyTotal = style({
  display: "grid",
  gap: 6,
  padding: 18,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
});

globalStyle(`${moneyTotal} dt`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: vars.font.strong,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

globalStyle(`${moneyTotal} dd`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: "clamp(28px, 4vw, 36px)",
  fontWeight: 560,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1.1,
});

export const moneyLedger = style({
  display: "grid",
  gap: 8,
});

export const ledgerList = style({
  display: "grid",
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const ledgerRow = style({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: 16,
  padding: "10px 0",
  borderTop: `1px solid ${vars.color.line}`,
  color: vars.color.ink,
  fontSize: 15,
  lineHeight: 1.5,
});

export const ledgerDetail = style({
  display: "block",
  color: vars.color.muted,
  fontSize: 14,
});

export const ledgerAmount = style({
  flexShrink: 0,
  fontVariantNumeric: "tabular-nums",
  fontWeight: vars.font.label,
});
