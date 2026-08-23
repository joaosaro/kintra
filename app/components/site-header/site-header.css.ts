import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

export const header = style({
  position: "sticky",
  top: 0,
  zIndex: zIndex.header,
  minHeight: 82,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 32,
  padding: "0 36px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: "rgba(255,253,250,.94)",
  backdropFilter: "blur(18px)",
  "@media": {
    "screen and (max-width: 900px)": {
      position: "relative",
      minHeight: 70,
      padding: "0 18px",
    },
  },
});

export const brand = style({
  minWidth: 0,
  display: "flex",
  alignItems: "center",
  gap: 24,
});

export const logo = style({
  flex: "0 0 auto",
  display: "flex",
  alignItems: "center",
});

export const logoImage = style({
  height: "clamp(44px, 5.2vw, 60px)",
  width: "auto",
  display: "block",
});

export const tagline = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  whiteSpace: "nowrap",
  "@media": { "screen and (max-width: 1050px)": { display: "none" } },
});

export const desktopNav = style({
  display: "flex",
  alignItems: "center",
  gap: 22,
  whiteSpace: "nowrap",
  "@media": { "screen and (max-width: 900px)": { display: "none" } },
});

export const secondary = style({
  color: "#30363d",
  fontSize: 14,
  fontWeight: 600,
  selectors: {
    '&[aria-current="page"]': { color: vars.color.positive },
    "&:hover": { color: vars.color.positive },
  },
});

export const saved = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  color: "#30363d",
  fontSize: 14,
  fontWeight: 600,
  selectors: { "&:hover": { color: vars.color.positive } },
});

export const contribute = style({
  minHeight: 42,
  display: "inline-flex",
  alignItems: "center",
  padding: "0 16px",
  border: `1px solid ${vars.color.ink}`,
  borderRadius: vars.radius.round,
  fontSize: 14,
  fontWeight: 750,
  selectors: {
    "&:hover": { background: vars.color.ink, color: "#fff" },
    '&[aria-current="page"]': { background: vars.color.ink, color: "#fff" },
  },
});

export const signIn = style({
  minHeight: 42,
  display: "inline-flex",
  alignItems: "center",
  padding: "0 17px",
  border: `1px solid ${vars.color.ink}`,
  borderRadius: vars.radius.round,
  background: vars.color.ink,
  color: "#fff",
  fontSize: 14,
  fontWeight: 750,
});

export const language = style({
  display: "flex",
  gap: 4,
  padding: 3,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
});

globalStyle(`${language} a`, {
  padding: "5px 8px",
  borderRadius: vars.radius.round,
  color: vars.color.muted,
  fontSize: 11,
  fontWeight: 750,
  textTransform: "uppercase",
});

globalStyle(`${language} a[aria-current="true"]`, {
  background: vars.color.ink,
  color: "#fff",
});

export const icon = style({
  width: 18,
  height: 18,
});

export const account = style({
  position: "relative",
});

export const accountSummary = style({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: 9,
  padding: 0,
  border: 0,
  background: "transparent",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
});

export const avatarImage = style({
  width: 40,
  height: 40,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "50%",
  objectFit: "cover",
});

export const avatarFallback = style({
  width: 40,
  height: 40,
  display: "grid",
  flex: "0 0 auto",
  placeItems: "center",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "50%",
  background: "#fff",
  fontWeight: 750,
});

export const accountName = style({
  maxWidth: 130,
  overflow: "hidden",
  fontSize: 14,
  fontWeight: 650,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "@media": { "screen and (max-width: 1120px)": { display: "none" } },
});

export const accountMenu = style({
  position: "absolute",
  top: "calc(100% + 12px)",
  right: 0,
  zIndex: zIndex.popover,
  width: 240,
  padding: 12,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 14,
  background: vars.color.paper,
  boxShadow: vars.shadow.floating,
});

export const accountIdentity = style({
  display: "grid",
  gap: 3,
  padding: "6px 8px 12px",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const accountEmail = style({
  overflow: "hidden",
  color: vars.color.muted,
  fontSize: 13,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const accountLink = style({
  display: "block",
  marginTop: 6,
  padding: "10px 8px",
  borderRadius: 8,
  fontWeight: 650,
  selectors: {
    "&:hover": { background: vars.color.soft },
    '&[aria-current="page"]': {
      background: vars.color.soft,
      color: vars.color.positive,
    },
  },
});

export const reviewPill = style({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 18,
  height: 18,
  padding: "0 5px",
  borderRadius: 99,
  background: "#c0392b",
  color: "#fff",
  fontSize: 11,
  fontWeight: 750,
  lineHeight: 1,
});

export const summaryPill = style([
  reviewPill,
  {
    position: "absolute",
    top: -6,
    right: -10,
    minWidth: 20,
    height: 20,
    boxShadow: `0 0 0 2px ${vars.color.paper}`,
  },
]);

export const menuLinkWithPill = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
});

export const signOut = style({
  width: "100%",
  marginTop: 2,
  padding: "10px 8px",
  border: 0,
  borderRadius: 8,
  background: "transparent",
  textAlign: "left",
  fontWeight: 650,
  selectors: { "&:hover": { background: vars.color.soft } },
});

export const menuButton = style({
  display: "none",
  minHeight: 42,
  alignItems: "center",
  gap: 10,
  padding: "0 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  background: "transparent",
  color: vars.color.ink,
  fontWeight: 700,
  "@media": { "screen and (max-width: 900px)": { display: "inline-flex" } },
});

export const menuIcon = style({
  width: 17,
  display: "grid",
  gap: 4,
});

globalStyle(`${menuIcon} i`, {
  height: 1,
  display: "block",
  background: "currentColor",
});

export const mobileLayer = style({
  position: "fixed",
  inset: 0,
  zIndex: zIndex.drawer,
  display: "none",
  "@media": { "screen and (max-width: 900px)": { display: "block" } },
});

export const backdrop = style({
  position: "absolute",
  inset: 0,
  width: "100%",
  border: 0,
  background: "rgba(17,24,39,.38)",
});

export const drawer = style({
  position: "absolute",
  top: 0,
  right: 0,
  width: "min(88vw, 390px)",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  padding: "22px 22px 26px",
  background: vars.color.paper,
  boxShadow: "-20px 0 50px rgba(17,24,39,.18)",
  overflowY: "auto",
});

export const drawerHeader = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  paddingBottom: 22,
  borderBottom: `1px solid ${vars.color.line}`,
});

export const drawerLogo = style({
  fontSize: 24,
  fontWeight: 500,
  letterSpacing: "-.035em",
});

export const drawerLogoImage = style({
  height: 52,
  width: "auto",
  display: "block",
});

export const closeButton = style({
  minHeight: 40,
  padding: "0 12px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.round,
  background: "transparent",
  fontWeight: 700,
});

export const mobileNav = style({
  display: "grid",
  padding: "20px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${mobileNav} a`, {
  minHeight: 54,
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "0 8px",
  borderRadius: 8,
  fontSize: 20,
  fontWeight: 650,
});

globalStyle(`${mobileNav} a[aria-current="page"]`, {
  background: vars.color.soft,
  color: vars.color.positive,
});

export const mobileContribute = style({
  marginTop: 8,
  justifyContent: "center",
  border: `1px solid ${vars.color.ink}`,
});

export const mobileAccount = style({
  display: "grid",
  gap: 4,
  marginTop: "auto",
  paddingTop: 22,
});

globalStyle(`${mobileAccount} > a, ${mobileAccount} button`, {
  width: "100%",
  minHeight: 48,
  display: "flex",
  alignItems: "center",
  padding: "0 10px",
  border: 0,
  borderRadius: 8,
  background: "transparent",
  color: vars.color.ink,
  font: "inherit",
  fontWeight: 650,
  textAlign: "left",
});

globalStyle(`${mobileAccount} > a[aria-current="page"]`, {
  background: vars.color.soft,
  color: vars.color.positive,
});

export const mobileIdentity = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  marginBottom: 10,
  padding: "0 8px 18px",
  borderBottom: `1px solid ${vars.color.line}`,
});

globalStyle(`${mobileIdentity} > div`, {
  minWidth: 0,
  display: "grid",
  gap: 3,
});

globalStyle(`${mobileIdentity} strong, ${mobileIdentity} span`, {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

globalStyle(`${mobileIdentity} span`, {
  color: vars.color.muted,
  fontSize: 13,
});

export const mobileSignIn = style({
  justifyContent: "center",
  background: `${vars.color.ink} !important`,
  color: "#fff !important",
});

export const mobileLanguage = style({
  display: "flex",
  alignItems: "center",
  gap: 8,
  marginTop: 12,
  paddingTop: 16,
  borderTop: `1px solid ${vars.color.line}`,
});

globalStyle(`${mobileLanguage} > span`, {
  marginRight: "auto",
  color: vars.color.muted,
  fontSize: 13,
  fontWeight: 650,
});

globalStyle(`${mobileLanguage} > a`, {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "auto",
  minHeight: 36,
  padding: "0 10px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.round,
  fontSize: 12,
});

globalStyle(`${mobileLanguage} > a[aria-current="true"]`, {
  background: vars.color.ink,
  color: "#fff",
});
