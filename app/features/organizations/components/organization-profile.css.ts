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
  flexWrap: "wrap",
  justifyContent: "space-between",
  gap: 16,
  marginBottom: 28,
});

export const manageBar = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 12,
});

export const manageBarStatus = style({
  color: vars.color.muted,
  fontSize: 13,
  fontWeight: 650,
});

globalStyle(`${manageBar} svg`, {
  width: 16,
  height: 16,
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
      outline: `2px solid ${vars.color.accent}`,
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
  color: vars.color.accent,
  fontWeight: 750,
});

export const title = style({
  margin: 0,
  fontSize: "clamp(38px,5vw,64px)",
  lineHeight: 0.95,
  letterSpacing: "-.055em",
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
  border: `1px solid color-mix(in srgb, ${vars.color.accent} 22%, transparent)`,
  borderRadius: 999,
  color: vars.color.accentStrong,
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

export const childSpaceCard = style({
  color: vars.color.ink,
  textDecoration: "none",
});

export const childSpaceName = style({
  display: "-webkit-box",
  overflow: "hidden",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
});

export const childSpacesFilter = style({
  display: "flex",
});

export const childSpacesShowAll = style({
  padding: 0,
  border: 0,
  background: "transparent",
  color: vars.color.accent,
  font: "inherit",
  fontWeight: 700,
  cursor: "pointer",
  textDecoration: "underline",
  textUnderlineOffset: 3,
});

export const childSpacesRegion = style({
  display: "grid",
  gap: 12,
  paddingTop: 12,
  borderTop: `1px solid ${vars.color.line}`,
});

globalStyle(`${childSpacesRegion} h3`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 16,
  lineHeight: 1.25,
});

export const childSpacesCity = style({
  display: "grid",
  gap: 8,
});

globalStyle(`${childSpacesCity} h4`, {
  margin: 0,
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 750,
  lineHeight: 1.3,
});

export const childSpacesNeighborhood = style({
  display: "grid",
  gap: 6,
});

globalStyle(`${childSpacesNeighborhood} h5`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 650,
  lineHeight: 1.3,
});

export const profileActionsPanel = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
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

globalStyle(`${affiliationControl} summary`, {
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

globalStyle(`${affiliationControl} summary::-webkit-details-marker`, {
  display: "none",
});

export const affiliationActive = style({
  background: `${vars.color.accent} !important`,
  borderColor: `${vars.color.accent} !important`,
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
  borderColor: vars.color.accent,
  background: vars.color.soft,
  color: vars.color.accent,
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
  borderColor: vars.color.accent,
  background: vars.color.soft,
});

globalStyle(`${visibilityChoiceGroup} input`, {
  marginTop: 3,
  accentColor: vars.color.accent,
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

export const affiliationRemoveForm = style({
  marginTop: 0,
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
  color: vars.color.accent,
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
  background: vars.color.accent,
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

export const ownershipChallengeNote = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.5,
});

export const heroImage = style({
  width: "100%",
  minHeight: 320,
  maxHeight: 520,
  objectFit: "cover",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  background: "#fff",
  "@media": {
    "screen and (max-width: 900px)": {
      height: "clamp(180px, 32svh, 300px)",
      minHeight: 0,
    },
  },
});

export const closingImage = style([
  heroImage,
  {
    display: "block",
    marginTop: 40,
  },
]);

export const heroFallback = style({
  position: "relative",
  minHeight: 320,
  overflow: "hidden",
  borderRadius: 14,
  border: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 900px)": {
      minHeight: "clamp(180px, 32svh, 300px)",
    },
  },
});

// Plain block wrapping the sticky tabs and the content grid, so the tabs can
// stick for the whole content height (a grid item only sticks within its row).
export const profileBody = style({
  minWidth: 0,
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
  display: "grid",
  // The rail's grids hold max-content buttons; an implicit auto column would
  // grow to fit them and push the page sideways, so pin each column to the
  // available width instead.
  gridTemplateColumns: "minmax(0, 1fr)",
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
  gridTemplateColumns: "minmax(0, 1fr)",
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
  background: vars.color.accent,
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
  color: vars.color.accent,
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
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 10,
});

export const connectedOwnership = style({
  display: "grid",
  gap: 8,
  padding: 12,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: vars.color.soft,
  justifyItems: "start",
});

export const connectedOwnershipBadge = style({
  display: "inline-flex",
  minHeight: 28,
  alignItems: "center",
  padding: "0 10px",
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: vars.color.white,
  fontSize: 12,
  fontWeight: 750,
});

export const connectedOwnershipText = style({
  margin: "0 !important",
  color: `${vars.color.ink} !important`,
});

globalStyle(`${connectedBody} > p`, {
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const connectedStatus = style({
  fontWeight: "750 !important",
  color: `${vars.color.accent} !important`,
});

export const connectedGroups = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 12,
});

export const connectedGroup = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 8,
  paddingTop: 12,
  borderTop: `1px solid ${vars.color.line}`,
});

export const connectedGroupHeading = style({
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: 8,
  margin: 0,
  color: vars.color.muted,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: ".08em",
  lineHeight: 1.3,
  textTransform: "uppercase",
});

export const connectedGroupCount = style({
  fontVariantNumeric: "tabular-nums",
  letterSpacing: 0,
});

export const connectedVerifiedHeading = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  color: vars.color.accentStrong,
});

globalStyle(`${connectedVerifiedHeading} svg`, {
  flexShrink: 0,
  width: 15,
  height: 15,
});

export const connectedMembers = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const connectedRepresentativeList = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 8,
  margin: 0,
  padding: 0,
  listStyle: "none",
});

export const connectedPerson = style({
  display: "inline-grid",
  gridTemplateColumns: "24px minmax(0, max-content)",
  maxWidth: 190,
  alignItems: "center",
  gap: 7,
  minHeight: 32,
  padding: "3px 9px 3px 3px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  background: vars.color.white,
  color: vars.color.ink,
  fontSize: 12,
  fontWeight: 750,
  textDecoration: "none",
  transition: "border-color 160ms ease, box-shadow 160ms ease",
  selectors: {
    "&:is(a):hover, &:is(a):focus-visible": {
      borderColor: vars.color.lineStrong,
      boxShadow: "0 4px 12px rgba(24, 24, 24, 0.08)",
    },
  },
});

export const connectedRepresentative = style({
  display: "grid",
  gridTemplateColumns: "30px minmax(0, 1fr)",
  alignItems: "center",
  gap: 9,
  minHeight: 40,
  padding: "4px 12px 4px 4px",
  border: `1px solid color-mix(in srgb, ${vars.color.accent} 35%, transparent)`,
  borderRadius: vars.radius.round,
  background: vars.color.accentSoft,
  color: vars.color.ink,
  fontSize: 13,
  fontWeight: 750,
  textDecoration: "none",
  transition: "border-color 160ms ease, box-shadow 160ms ease",
  selectors: {
    "&:hover, &:focus-visible": {
      borderColor: vars.color.accent,
      boxShadow: "0 4px 12px rgba(24, 24, 24, 0.08)",
    },
  },
});

export const connectedPersonAvatar = style({
  display: "grid",
  width: 24,
  height: 24,
  placeItems: "center",
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: vars.color.white,
  fontSize: 10,
  fontWeight: 800,
  lineHeight: 1,
  overflow: "hidden",
});

export const connectedRepresentativeAvatar = style([
  connectedPersonAvatar,
  {
    width: 30,
    height: 30,
    background: vars.color.accent,
    fontSize: 11,
  },
]);

export const connectedMiniAvatar = style([
  connectedPersonAvatar,
  {
    width: 24,
    height: 24,
    marginLeft: -7,
    border: `2px solid ${vars.color.paper}`,
    background: vars.color.muted,
    fontSize: 9,
  },
]);

globalStyle(
  `${connectedPersonAvatar} img, ${connectedRepresentativeAvatar} img, ${connectedMiniAvatar} img`,
  {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
);

export const connectedInterested = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: 8,
});

globalStyle(`${connectedInterested} > summary`, {
  display: "flex",
  alignItems: "center",
  gap: 8,
  minHeight: 32,
  borderRadius: vars.radius.control,
  color: vars.color.muted,
  cursor: "pointer",
  fontSize: 12,
  fontWeight: 650,
  listStyle: "none",
});

globalStyle(`${connectedInterested} > summary::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${connectedInterested} > summary:hover`, {
  color: vars.color.ink,
});

globalStyle(`${connectedInterested} > summary svg`, {
  flexShrink: 0,
  width: 14,
  height: 14,
  marginLeft: "auto",
  transition: "transform 160ms ease",
});

globalStyle(`${connectedInterested}[open] > summary svg`, {
  transform: "rotate(180deg)",
});

export const connectedMiniAvatars = style({
  display: "flex",
  flexShrink: 0,
  paddingLeft: 7,
});

export const connectedMemberBlurred = style({
  filter: "blur(5px)",
  userSelect: "none",
});

export const tabs = style({
  position: "sticky",
  top: 80,
  zIndex: 5,
  display: "flex",
  gap: 24,
  overflowX: "auto",
  margin: "0 0 48px",
  padding: "14px 0 0",
  borderBottom: `1px solid ${vars.color.line}`,
  background: `color-mix(in srgb, ${vars.color.paper} 94%, transparent)`,
  backdropFilter: "blur(12px)",
  scrollbarWidth: "none",
  "@media": {
    // The site header stops being sticky here, so pin the tabs to the very top.
    "screen and (max-width: 900px)": {
      top: 0,
      width: "100%",
      gap: 20,
      marginBottom: 0,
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
  background: vars.color.accent,
  opacity: 0,
  transform: "scaleX(.45)",
  transition: "opacity 180ms ease, transform 180ms ease",
});

globalStyle(`${tabs} a:hover`, {
  color: vars.color.ink,
});

globalStyle(`${tabs} a[aria-current="location"]`, {
  color: vars.color.accent,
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
  "@media": {
    "screen and (max-width: 900px)": {
      scrollMarginTop: 64,
    },
  },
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
  whiteSpace: "pre-line",
});

export const info = style({
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  "@media": {
    "screen and (max-width: 800px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
});

export const disclosures = style({
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  marginTop: 28,
  "@media": {
    "screen and (max-width: 800px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
    },
  },
});

export const disclosure = style({
  display: "grid",
  alignContent: "start",
  gap: 4,
  minWidth: 0,
});

globalStyle(`${disclosure} > strong`, {
  fontSize: 14,
  fontWeight: vars.font.strong,
});

globalStyle(`${disclosure} > p`, {
  margin: 0,
  color: "#30363d",
  lineHeight: 1.5,
});

export const disclosureDetails = style({
  display: "grid",
  gap: 8,
  marginTop: 4,
});

globalStyle(`${disclosureDetails} summary`, {
  display: "inline-flex",
  width: "fit-content",
  alignItems: "center",
  gap: 4,
  color: vars.color.muted,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: vars.font.label,
  listStyle: "none",
});

globalStyle(`${disclosureDetails} summary::-webkit-details-marker`, {
  display: "none",
});

globalStyle(`${disclosureDetails} summary svg`, {
  width: 14,
  height: 14,
  flexShrink: 0,
  transition: "transform .16s ease",
});

globalStyle(`${disclosureDetails}[open] summary svg`, {
  transform: "rotate(180deg)",
});

export const infoSection = style({
  marginTop: 32,
});

export const textBlock = style({
  margin: 0,
  color: "#30363d",
  lineHeight: 1.7,
  whiteSpace: "pre-line",
  overflowWrap: "anywhere",
});

export const mapAddress = style({
  display: "flex",
  alignItems: "flex-start",
  gap: 10,
  marginTop: 16,
  color: "#30363d",
});

export const mapAddressNote = style({
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${mapAddress} svg`, {
  width: 18,
  height: 18,
  flex: "0 0 auto",
  marginTop: 3,
  color: vars.color.accent,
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
  background: vars.color.soft,
  "@media": {
    "screen and (max-width: 760px)": {
      gridTemplateColumns: "1fr",
      padding: 18,
    },
  },
});

export const initiativeAreaMapSection = style({
  gridColumn: "1 / -1",
  height: 320,
  overflow: "hidden",
  borderRadius: 12,
  border: `1px solid ${vars.color.line}`,
  background: vars.color.white,
  "@media": {
    "screen and (max-width: 760px)": {
      height: 280,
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
  background: vars.color.accentSoft,
  color: vars.color.accent,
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
  whiteSpace: "pre-line",
});
