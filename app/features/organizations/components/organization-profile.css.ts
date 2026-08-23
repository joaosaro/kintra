import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  backgroundColor: vars.color.paper,
});

export const main = style({
  minWidth: 0,
  width: "min(100% - 48px, 1120px)",
  margin: "0 auto",
  padding: "28px 0 52px",
  "@media": {
    "screen and (max-width: 620px)": {
      width: "min(100% - 32px, 1120px)",
      padding: "20px 0 40px",
    },
  },
});

export const topBar = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
  marginBottom: 28,
});

export const back = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  minWidth: 0,
});

globalStyle(`${back} svg`, {
  width: 18,
});

export const actionsMenu = style({
  position: "relative",
  flex: "0 0 auto",
});

export const actionsMenuTrigger = style({
  display: "inline-flex",
  minHeight: 36,
  alignItems: "center",
  gap: 8,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  fontSize: 13,
  fontWeight: 700,
  lineHeight: 1,
  cursor: "pointer",
  listStyle: "none",
  transition: "border-color 140ms ease, background 140ms ease",
  selectors: {
    "&:hover": {
      borderColor: vars.color.ink,
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 2,
    },
  },
});

globalStyle(`${actionsMenuTrigger}::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${actionsMenuTrigger} svg`, {
  width: 18,
  height: 18,
});

export const actionsMenuPanel = style({
  position: "absolute",
  zIndex: 20,
  top: "calc(100% + 8px)",
  right: 0,
  display: "grid",
  minWidth: 210,
  overflow: "hidden",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  boxShadow: vars.shadow.floating,
});

globalStyle(`${actionsMenuPanel} a`, {
  display: "flex",
  alignItems: "center",
  minHeight: 40,
  padding: "0 14px",
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 650,
  textDecoration: "none",
  whiteSpace: "nowrap",
});

globalStyle(`${actionsMenuPanel} a:hover`, {
  background: vars.color.soft,
});

export const hero = style({
  display: "grid",
  gap: 24,
  paddingBottom: 32,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const identity = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 16,
});

globalStyle(`${identity} > div`, {
  minWidth: 0,
});

export const logo = style({
  width: 72,
  height: 72,
  flex: "0 0 auto",
  objectFit: "contain",
  padding: 8,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 10,
  background: "#fff",
  boxSizing: "border-box",
  "@media": {
    "screen and (max-width: 620px)": {
      width: 60,
      height: 60,
      padding: 6,
    },
  },
});

export const logoFallback = style({
  width: 72,
  height: 72,
  flex: "0 0 auto",
  display: "grid",
  placeItems: "center",
  borderRadius: 10,
  "@media": {
    "screen and (max-width: 620px)": {
      width: 60,
      height: 60,
    },
  },
});

globalStyle(`${logoFallback} > span`, {
  background: "rgba(255,255,255,.32)",
});

export const category = style({
  margin: "0 0 10px",
  color: vars.color.positive,
  fontWeight: 750,
});

export const title = style({
  margin: 0,
  fontSize: "clamp(38px,5vw,64px)",
  lineHeight: 0.95,
  letterSpacing: "-.055em",
});

export const titleRow = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 10,
});

const ownershipBadgeBase = style({
  position: "relative",
  display: "inline-flex",
  minHeight: 24,
  alignItems: "center",
  gap: 5,
  padding: "2px 8px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 999,
  fontFamily: "inherit",
  fontSize: 11,
  fontWeight: 750,
  letterSpacing: ".02em",
  lineHeight: 1,
  textDecoration: "none",
  whiteSpace: "nowrap",
  cursor: "help",
  selectors: {
    "&::after": {
      content: "attr(data-tooltip)",
      position: "absolute",
      zIndex: 10,
      top: "calc(100% + 9px)",
      left: "50%",
      width: 230,
      padding: "9px 11px",
      borderRadius: 8,
      background: vars.color.ink,
      color: vars.color.white,
      fontSize: 12,
      fontWeight: 500,
      letterSpacing: 0,
      lineHeight: 1.45,
      opacity: 0,
      pointerEvents: "none",
      transform: "translate(-50%, -4px)",
      transition: "opacity 140ms ease, transform 140ms ease",
      whiteSpace: "normal",
    },
    "&:hover::after, &:focus-visible::after": {
      opacity: 1,
      transform: "translate(-50%, 0)",
    },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 2,
    },
  },
  "@media": {
    "screen and (max-width: 620px)": {
      selectors: {
        "&::after": {
          left: 0,
          transform: "translate(0, -4px)",
        },
        "&:hover::after, &:focus-visible::after": {
          transform: "translate(0, 0)",
        },
      },
    },
  },
});

export const ownerBadge = style([
  ownershipBadgeBase,
  {
    borderColor: "rgba(62,124,56,.28)",
    background: "rgba(120,187,162,.16)",
    color: vars.color.positive,
  },
]);

export const kintraeBadge = style([
  ownershipBadgeBase,
  {
    background: vars.color.white,
    color: vars.color.muted,
    cursor: "pointer",
    selectors: {
      "&:hover": {
        borderColor: vars.color.positive,
        color: vars.color.positive,
      },
    },
  },
]);

globalStyle(`${kintraeBadge} img`, {
  width: 15,
  height: 15,
});

export const meta = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 7,
  alignItems: "center",
  marginTop: 12,
  color: vars.color.muted,
});

globalStyle(`${meta} svg`, {
  width: 18,
});

export const umbrellaLine = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 7,
  alignItems: "center",
  margin: "8px 0 0",
  color: vars.color.info,
  fontSize: 14,
  fontWeight: 750,
});

globalStyle(`${umbrellaLine} svg`, {
  width: 17,
  height: 17,
});

globalStyle(`${umbrellaLine} a`, {
  color: "inherit",
  textUnderlineOffset: 3,
});

export const description = style({
  maxWidth: 760,
  margin: 0,
  fontSize: 18,
  lineHeight: 1.6,
});

export const categoryList = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${categoryList} span`, {
  padding: "7px 11px",
  border: "1px solid rgba(62,124,56,.22)",
  borderRadius: 999,
  color: "#4d7a45",
});

export const childSpacesPanel = style({
  display: "grid",
  gap: 14,
  maxWidth: 760,
  padding: 16,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,255,255,.62)",
});

globalStyle(`${childSpacesPanel} h2`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 18,
  lineHeight: 1.25,
});

globalStyle(`${childSpacesPanel} p`, {
  margin: "4px 0 0",
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.45,
});

export const childSpacesList = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 8,
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const childSpaceLink = style({
  display: "grid",
  gridTemplateColumns: "40px minmax(0, 1fr)",
  alignItems: "center",
  gap: 10,
  minHeight: 58,
  padding: 8,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: "#fff",
  color: vars.color.ink,
  textDecoration: "none",
  selectors: {
    "&:hover": {
      borderColor: vars.color.lineStrong,
    },
  },
});

export const childSpaceLogo = style({
  display: "grid",
  width: 40,
  height: 40,
  placeItems: "center",
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: "#fff",
});

globalStyle(`${childSpaceLogo} img`, {
  width: "100%",
  height: "100%",
  padding: 4,
  boxSizing: "border-box",
  objectFit: "contain",
});

export const childSpaceFallback = style({
  display: "grid",
  width: 40,
  height: 40,
  placeItems: "center",
  overflow: "hidden",
  borderRadius: 7,
});

globalStyle(`${childSpaceFallback} > span`, {
  background: "transparent",
});

globalStyle(`${childSpaceLink} strong`, {
  display: "block",
  minWidth: 0,
  overflow: "hidden",
  fontSize: 14,
  lineHeight: 1.25,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${childSpaceLink} small`, {
  display: "block",
  minWidth: 0,
  overflow: "hidden",
  marginTop: 3,
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.25,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  marginTop: 24,
  "@media": {
    "screen and (max-width: 620px)": {
      flexDirection: "column",
    },
  },
});

globalStyle(`${actions} a, ${actions} button`, {
  display: "inline-flex",
  minHeight: 48,
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  padding: "0 18px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  fontWeight: 750,
});

globalStyle(`${actions} svg`, { width: 18, height: 18 });

export const profileActionsPanel = style({
  display: "grid",
  gap: 10,
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,255,255,.72)",
});

export const profileActionGroup = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 10,
});

globalStyle(`${profileActionGroup} form`, {
  minWidth: 0,
});

globalStyle(`${profileActionGroup} a, ${profileActionGroup} button`, {
  display: "inline-flex",
  width: "100%",
  minHeight: 44,
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  color: vars.color.ink,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: 14,
  fontWeight: 750,
  lineHeight: 1,
  textDecoration: "none",
});

globalStyle(`${profileActionGroup} svg`, {
  width: 18,
  height: 18,
});

globalStyle(`${profileActionsPanel} ${actionsMenu}`, {
  width: "100%",
});

globalStyle(`${profileActionsPanel} ${actionsMenuTrigger}`, {
  width: "100%",
  minHeight: 42,
  justifyContent: "center",
});

globalStyle(`${profileActionsPanel} ${actionsMenuPanel}`, {
  right: 0,
  left: "auto",
  width: "100%",
  minWidth: 0,
});

export const affiliationControl = style({
  position: "relative",
});

globalStyle(`${actions} ${affiliationControl} summary`, {
  display: "inline-flex",
  minHeight: 48,
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  padding: "0 18px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  fontWeight: 750,
  cursor: "pointer",
  listStyle: "none",
});

globalStyle(`${actions} ${affiliationControl} summary::-webkit-details-marker`, {
  display: "none",
});

export const affiliationActive = style({
  background: `${vars.color.positive} !important`,
  borderColor: `${vars.color.positive} !important`,
  color: "white",
});

export const affiliationPanel = style({
  position: "absolute",
  top: "calc(100% + 10px)",
  left: 0,
  zIndex: 20,
  width: "min(440px, calc(100vw - 36px))",
  padding: 18,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: "white",
  boxShadow: "0 18px 44px rgba(23, 32, 23, .16)",
  "@media": {
    "screen and (max-width: 620px)": {
      position: "static",
      width: "100%",
      marginTop: 10,
      boxShadow: "none",
    },
  },
});

globalStyle(`${affiliationPanel} h2`, {
  margin: "0 0 8px",
  fontSize: 18,
  lineHeight: 1.25,
});

globalStyle(`${affiliationPanel} p`, {
  margin: "0 0 14px",
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const affiliationForm = style({
  display: "grid",
  gap: 12,
});

export const affiliationChoiceGroup = style({
  display: "grid",
  gap: 9,
  minWidth: 0,
  padding: 0,
  margin: 0,
  border: 0,
});

globalStyle(`${affiliationChoiceGroup} legend`, {
  marginBottom: 9,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const affiliationChoiceGrid = style({
  display: "grid",
  gridTemplateColumns: "1fr",
  gap: 8,
});

globalStyle(`${affiliationChoiceGrid} label`, {
  position: "relative",
  display: "flex",
  minHeight: 36,
  alignItems: "center",
  justifyContent: "center",
  padding: "0 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: vars.color.paper,
  color: vars.color.ink,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 750,
});

globalStyle(`${affiliationChoiceGrid} input`, {
  position: "absolute",
  opacity: 0,
  pointerEvents: "none",
});

globalStyle(`${affiliationChoiceGrid} label:has(input:checked)`, {
  borderColor: vars.color.positive,
  background: vars.color.soft,
  color: vars.color.positive,
});

export const visibilityChoiceGroup = style({
  display: "grid",
  gap: 8,
  minWidth: 0,
  padding: 0,
  margin: 0,
  border: 0,
});

globalStyle(`${visibilityChoiceGroup} legend`, {
  marginBottom: 9,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 750,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

globalStyle(`${visibilityChoiceGroup} label`, {
  display: "flex",
  gap: 8,
  alignItems: "flex-start",
  padding: "9px 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 7,
  background: vars.color.paper,
  color: vars.color.ink,
  cursor: "pointer",
});

globalStyle(`${visibilityChoiceGroup} label:has(input:checked)`, {
  borderColor: vars.color.positive,
  background: vars.color.soft,
});

globalStyle(`${visibilityChoiceGroup} input`, {
  marginTop: 3,
  accentColor: vars.color.positive,
});

globalStyle(`${visibilityChoiceGroup} strong`, {
  display: "block",
  fontSize: 14,
});

globalStyle(`${visibilityChoiceGroup} small`, {
  display: "block",
  marginTop: 3,
  color: vars.color.muted,
  fontSize: 12,
  lineHeight: 1.35,
});

export const affiliationFormActions = style({
  display: "flex",
});

globalStyle(`${affiliationFormActions} button`, {
  minHeight: 38,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 16px",
  border: `1px solid ${vars.color.positive}`,
  borderRadius: 8,
  background: vars.color.ink,
  color: "white",
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 800,
});

export const affiliationRemoveForm = style({
  marginTop: 0,
});

globalStyle(`${affiliationRemoveForm} button`, {
  minHeight: 38,
  padding: 0,
  border: 0,
  background: "transparent",
  color: vars.color.muted,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 750,
  textDecoration: "underline",
});

export const connectionComposer = style({
  display: "grid",
  gap: 12,
  marginTop: 0,
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,255,255,.72)",
});

export const connectionComposerHeader = style({
  display: "flex",
  gap: 12,
  alignItems: "center",
  justifyContent: "space-between",
  "@media": {
    "screen and (max-width: 620px)": {
      alignItems: "flex-start",
      flexDirection: "column",
    },
  },
});

globalStyle(`${connectionComposerHeader} p`, {
  margin: "0 0 5px",
  color: vars.color.positive,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: ".1em",
  textTransform: "uppercase",
});

globalStyle(`${connectionComposerHeader} h2`, {
  margin: 0,
  fontSize: 18,
  fontWeight: 750,
  lineHeight: 1.2,
});

globalStyle(`${connectionComposerHeader} > span`, {
  display: "inline-flex",
  minHeight: 32,
  alignItems: "center",
  padding: "0 11px",
  borderRadius: vars.radius.round,
  background: vars.color.positive,
  color: "white",
  fontSize: 12,
  fontWeight: 800,
  textTransform: "uppercase",
});

export const connectionComposerIntro = style({
  maxWidth: 640,
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const connectionComposerDisclosure = style({
  display: "grid",
  gap: 12,
});

globalStyle(`${connectionComposerDisclosure} summary`, {
  display: "flex",
  minHeight: 38,
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
  padding: "0 12px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "white",
  color: vars.color.ink,
  cursor: "pointer",
  fontSize: 14,
  fontWeight: 800,
  listStyle: "none",
});

globalStyle(`${connectionComposerDisclosure} summary::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${connectionComposerDisclosure} summary svg`, {
  width: 16,
  height: 16,
  flexShrink: 0,
  transition: "transform .16s ease",
});

globalStyle(`${connectionComposerDisclosure}[open] summary svg`, {
  transform: "rotate(180deg)",
});

export const shareStatus = style({
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
});

export const primary = style({
  background: `${vars.color.ink} !important`,
  color: "white",
});

export const savedActive = style({
  background: `${vars.color.positive} !important`,
  borderColor: `${vars.color.positive} !important`,
  color: "white",
});

export const heroImageSingle = style({
  width: "100%",
});

export const heroImageGrid = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 14,
  "@media": {
    "screen and (max-width: 700px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const heroImage = style({
  width: "100%",
  minHeight: 320,
  maxHeight: 520,
  objectFit: "cover",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
});

export const heroFallback = style({
  minHeight: 320,
  display: "grid",
  placeItems: "center",
  borderRadius: 14,
});

globalStyle(`${heroFallback} > span`, {
  width: 104,
  height: 104,
  background: "rgba(255,255,255,.36)",
});

export const profileContent = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 260px",
  gap: 48,
  alignItems: "start",
  "@media": {
    "screen and (max-width: 900px)": {
      display: "flex",
      flexDirection: "column",
      gap: 0,
    },
  },
});

export const sections = style({
  minWidth: 0,
  gridColumn: 1,
  gridRow: 2,
  width: "100%",
  "@media": {
    "screen and (max-width: 900px)": {
      order: 3,
    },
  },
});

export const profileRail = style({
  position: "sticky",
  top: 112,
  gridColumn: 2,
  gridRow: 2,
  display: "grid",
  gap: 14,
  minWidth: 0,
  "@media": {
    "screen and (max-width: 900px)": {
      position: "static",
      order: 2,
      width: "100%",
      marginTop: 24,
    },
  },
});

export const connectedPanel = style({
  display: "grid",
  gap: 12,
  margin: 0,
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,255,255,.72)",
});

export const connectedLead = style({
  display: "flex",
  minWidth: 0,
  gap: 12,
  alignItems: "center",
});

export const connectedAvatars = style({
  display: "flex",
  flexShrink: 0,
  paddingLeft: 8,
});

globalStyle(`${connectedAvatars} span`, {
  display: "grid",
  width: 30,
  height: 30,
  placeItems: "center",
  marginLeft: -8,
  border: `2px solid ${vars.color.paper}`,
  borderRadius: vars.radius.round,
  background: vars.color.positive,
  color: "white",
  fontSize: 10,
  fontWeight: 800,
  overflow: "hidden",
});

globalStyle(`${connectedAvatars} span:nth-child(2n)`, {
  background: vars.color.ink,
});

globalStyle(`${connectedAvatars} img`, {
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

export const connectedKicker = style({
  margin: "0 0 6px",
  color: vars.color.positive,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: ".1em",
  textTransform: "uppercase",
});

globalStyle(`${connectedLead} h2`, {
  margin: 0,
  fontSize: 18,
  fontWeight: 750,
  lineHeight: 1.2,
});

export const connectedBody = style({
  display: "grid",
  gap: 10,
});

export const connectedChips = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${connectedChips} span`, {
  display: "inline-flex",
  minHeight: 28,
  alignItems: "center",
  padding: "0 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: "white",
  color: vars.color.ink,
  fontSize: 12,
  fontWeight: 750,
});

globalStyle(`${connectedBody} > p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const connectedStatus = style({
  fontWeight: "750 !important",
  color: `${vars.color.positive} !important`,
});

export const connectedMembers = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
});

globalStyle(`${connectedMembers} > span`, {
  display: "inline-grid",
  gridTemplateColumns: "24px minmax(0, max-content)",
  maxWidth: 190,
  alignItems: "center",
  gap: 7,
  minHeight: 32,
  padding: "3px 9px 3px 3px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: "white",
  color: vars.color.ink,
  fontSize: 12,
  fontWeight: 750,
});

globalStyle(`${connectedMembers} strong`, {
  display: "grid",
  width: 24,
  height: 24,
  placeItems: "center",
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: "white",
  fontSize: 10,
  lineHeight: 1,
  overflow: "hidden",
});

globalStyle(`${connectedMembers} strong img`, {
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

globalStyle(`${connectedMembers} small`, {
  display: "inline-block",
  marginLeft: 5,
  color: vars.color.muted,
  fontSize: 11,
  fontWeight: 650,
});

globalStyle(`${connectedMembers} em`, {
  color: vars.color.muted,
  fontSize: 12,
  fontStyle: "normal",
  fontWeight: 750,
});

export const tabs = style({
  position: "sticky",
  top: 80,
  zIndex: 5,
  gridColumn: "1 / -1",
  gridRow: 1,
  display: "flex",
  gap: 24,
  overflowX: "auto",
  marginTop: 0,
  padding: "14px 0 0",
  borderBottom: `1px solid ${vars.color.line}`,
  background: "rgba(255, 253, 250, .94)",
  backdropFilter: "blur(12px)",
  scrollbarWidth: "none",
  "@media": {
    "screen and (max-width: 900px)": {
      width: "100%",
      gap: 20,
      padding: "18px 0 0",
    },
  },
});

globalStyle(`${tabs} a`, {
  position: "relative",
  display: "flex",
  minHeight: 40,
  alignItems: "center",
  flex: "0 0 auto",
  padding: "0 2px 12px",
  borderRadius: 0,
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 650,
  textDecoration: "none",
  whiteSpace: "nowrap",
  transition: "color 180ms ease",
});

globalStyle(`${tabs} a::before`, {
  content: "",
  position: "absolute",
  right: 0,
  bottom: -1,
  left: 0,
  width: "100%",
  height: 3,
  borderRadius: vars.radius.round,
  background: vars.color.positive,
  opacity: 0,
  transform: "scaleX(.45)",
  transition: "opacity 180ms ease, transform 180ms ease",
});

globalStyle(`${tabs} a:hover`, {
  color: vars.color.ink,
});

globalStyle(`${tabs} a[aria-current="location"]`, {
  color: vars.color.positive,
});

globalStyle(`${tabs} a[aria-current="location"]::before`, {
  opacity: 1,
  transform: "scaleX(1)",
});

globalStyle(`${tabs}::-webkit-scrollbar`, {
  display: "none",
});

export const section = style({
  padding: "32px 0",
  borderBottom: `1px solid ${vars.color.line}`,
  scrollMarginTop: 132,
});

export const sectionHeader = style({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: 16,
  marginBottom: 16,
  "@media": {
    "screen and (max-width: 620px)": {
      alignItems: "stretch",
      flexDirection: "column",
      gap: 10,
    },
  },
});

export const heading = style({
  margin: 0,
  fontSize: 22,
});

export const subheading = style({
  margin: 0,
  fontSize: 16,
  fontWeight: 750,
});

export const body = style({
  lineHeight: 1.7,
  color: "#30363d",
});

export const tags = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  marginTop: 20,
});

globalStyle(`${tags} span`, {
  padding: "7px 11px",
  border: "1px solid rgba(62,124,56,.22)",
  borderRadius: 999,
  color: "#4d7a45",
});

export const info = style({
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  "@media": {
    "screen and (max-width: 800px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const publicPosition = style({
  marginTop: 28,
});

globalStyle(`${publicPosition} h3`, {
  margin: "0 0 12px",
  fontSize: 16,
});

export const infoSection = style({
  marginTop: 32,
});

export const inlineContactEdit = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 10,
  marginTop: 18,
});

export const inlineEditButton = style({
  display: "inline-flex",
  minHeight: 34,
  alignItems: "center",
  justifyContent: "center",
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  color: vars.color.ink,
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 750,
  cursor: "pointer",
  selectors: {
    "&:hover": {
      borderColor: vars.color.positive,
      color: vars.color.positive,
    },
  },
});

export const inlineForm = style({
  width: "min(100%, 620px)",
  display: "grid",
  gap: 14,
  padding: 16,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
  boxShadow: "0 16px 34px rgba(45, 38, 24, .08)",
});

export const inlineFormHeader = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
});

globalStyle(`${inlineFormHeader} h3`, {
  margin: 0,
  fontSize: 15,
});

export const inlineIconButton = style({
  width: 34,
  height: 34,
  display: "inline-grid",
  placeItems: "center",
  flex: "0 0 auto",
  padding: 0,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
  color: vars.color.muted,
  cursor: "pointer",
});

globalStyle(`${inlineIconButton} svg`, {
  width: 17,
  height: 17,
});

export const inlineFields = style({
  display: "grid",
  gap: 12,
});

export const inlineFieldset = style({
  minWidth: 0,
  display: "grid",
  gap: 14,
  margin: 0,
  padding: 0,
  border: 0,
});

export const inlineColumns = style({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 12,
  "@media": {
    "screen and (max-width: 620px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const inlineInput = style({
  width: "100%",
  minHeight: 42,
  boxSizing: "border-box",
  padding: "8px 11px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
});

export const inlineRadioGroup = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${inlineRadioGroup} label`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
  fontSize: 14,
  cursor: "pointer",
});

export const inlineActions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

globalStyle(`${inlineActions} button`, {
  minHeight: 38,
  padding: "0 13px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 8,
  background: vars.color.white,
  color: vars.color.ink,
  fontFamily: "inherit",
  fontWeight: 750,
  cursor: "pointer",
});

globalStyle(`${inlineActions} button[type="submit"]`, {
  background: vars.color.ink,
  borderColor: vars.color.ink,
  color: vars.color.white,
});

globalStyle(`${inlineActions} button:disabled`, {
  cursor: "wait",
  opacity: 0.68,
});

export const inlineError = style({
  margin: 0,
  color: vars.color.danger,
  fontSize: 13,
});

export const textBlock = style({
  margin: 0,
  color: "#30363d",
  lineHeight: 1.7,
  whiteSpace: "pre-line",
});

export const mapAddress = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 10,
  marginTop: 16,
  color: "#30363d",
});

globalStyle(`${mapAddress} svg`, {
  width: 18,
  height: 18,
  flex: "0 0 auto",
  marginTop: 3,
  color: vars.color.positive,
});

globalStyle(`${mapAddress} p`, {
  margin: 0,
  lineHeight: 1.6,
});

export const mapSection = style({
  marginTop: 18,
  height: 420,
  overflow: "hidden",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 900px)": {
      height: 360,
    },
  },
});

export const areaPanel = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, .9fr) minmax(260px, 1fr)",
  gap: 22,
  marginTop: 18,
  padding: 22,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "linear-gradient(135deg, rgba(169,207,221,.16), rgba(255,253,250,.96)), #fffdfa",
  "@media": {
    "screen and (max-width: 760px)": {
      gridTemplateColumns: "1fr",
      padding: 18,
    },
  },
});

export const areaIcon = style({
  display: "inline-grid",
  width: 38,
  height: 38,
  placeItems: "center",
  marginBottom: 14,
  borderRadius: vars.radius.round,
  background: vars.color.positiveSoft,
  color: vars.color.positive,
});

globalStyle(`${areaIcon} svg`, {
  width: 19,
  height: 19,
});

globalStyle(`${areaPanel} h3`, {
  margin: "0 0 10px",
  color: vars.color.ink,
  fontSize: 18,
});

globalStyle(`${areaPanel} p`, {
  margin: 0,
  color: "#30363d",
  lineHeight: 1.65,
});

globalStyle(`${areaPanel} dl`, {
  display: "grid",
  gap: 12,
  margin: 0,
});

globalStyle(`${areaPanel} dl > div`, {
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,255,255,.76)",
});

globalStyle(`${areaPanel} dt`, {
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: ".03em",
  textTransform: "uppercase",
});

globalStyle(`${areaPanel} dd`, {
  margin: "5px 0 0",
  color: vars.color.ink,
  lineHeight: 1.5,
});
