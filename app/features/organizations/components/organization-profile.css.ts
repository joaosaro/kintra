import { globalStyle, style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";

export const page = style({ minHeight: "100vh", background: vars.color.paper });
export const layout = style({
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) minmax(360px,34vw)",
  "@media": {
    "screen and (max-width: 1180px)": { gridTemplateColumns: "1fr" },
  },
});
export const main = style({
  minWidth: 0,
  padding: "28px 38px 52px",
  "@media": { "screen and (max-width: 620px)": { padding: "20px 18px 40px" } },
});
export const side = style({
  minWidth: 0,
  borderLeft: `1px solid ${vars.color.line}`,
  background: "rgba(246,244,239,.7)",
  "@media": { "screen and (max-width: 1180px)": { borderLeft: 0 } },
});
export const topBar = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: 28,
});
export const back = style({
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
});
globalStyle(`${back} svg`, { width: 18 });
export const editLink = style({
  fontSize: 13,
  fontWeight: 650,
  padding: "6px 12px",
  border: `1px solid currentColor`,
  borderRadius: 6,
  textDecoration: "none",
  color: "inherit",
  opacity: 0.5,
  selectors: { "&:hover": { opacity: 1 } },
});
export const hero = style({
  display: "grid",
  gridTemplateColumns: "minmax(280px,.8fr) minmax(340px,1.2fr)",
  gap: 34,
  alignItems: "center",
  paddingBottom: 32,
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": { "screen and (max-width: 800px)": { gridTemplateColumns: "1fr" } },
});
export const heroCopy = style({ minWidth: 0 });
export const identity = style({
  display: "flex",
  alignItems: "center",
  gap: 16,
});
globalStyle(`${identity} > div`, { minWidth: 0 });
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
export const category = style({
  margin: "0 0 10px",
  color: vars.color.positive,
  fontWeight: 750,
});
export const title = style({
  margin: 0,
  fontSize: "clamp(38px,5vw,68px)",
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
globalStyle(`${meta} svg`, { width: 18 });
export const description = style({
  maxWidth: 540,
  margin: "24px 0 16px",
  fontSize: 18,
  lineHeight: 1.6,
});
export const status = style({ color: vars.color.muted });
globalStyle(`${status} strong`, { color: vars.color.positive });
export const actions = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 12,
  marginTop: 24,
  "@media": { "screen and (max-width: 620px)": { flexDirection: "column" } },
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
export const primary = style({
  background: `${vars.color.ink} !important`,
  color: "white",
});
export const savedActive = style({
  background: `${vars.color.positive} !important`,
  borderColor: `${vars.color.positive} !important`,
  color: "white",
});
export const venue = style({
  minHeight: 350,
  borderRadius: 9,
  background:
    "radial-gradient(circle at 20% 18%,#527b43 0 6%,transparent 6.5%),radial-gradient(circle at 70% 70%,#6d8c52 0 7%,transparent 7.5%),linear-gradient(160deg,#f0d89d,#98683e)",
  "@media": { "screen and (max-width: 800px)": { gridRow: 1, minHeight: 260 } },
});
export const tabs = style({
  display: "flex",
  gap: 34,
  overflowX: "auto",
  padding: "22px 0 14px",
  borderBottom: `1px solid ${vars.color.line}`,
});
export const section = style({
  padding: "32px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});
export const aboutGrid = style({
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) minmax(280px,.8fr)",
  gap: 48,
  "@media": { "screen and (max-width: 800px)": { gridTemplateColumns: "1fr" } },
});
export const heading = style({ margin: "0 0 16px", fontSize: 22 });
export const body = style({ lineHeight: 1.7, color: "#30363d" });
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
export const info = style({ display: "grid", gap: 16 });
export const infoRow = style({
  display: "grid",
  gridTemplateColumns: "24px minmax(0,1fr)",
  gap: 12,
});
globalStyle(`${infoRow} svg`, { width: 19, color: vars.color.muted });
globalStyle(`${infoRow} p`, {
  margin: "3px 0 0",
  color: vars.color.muted,
  lineHeight: 1.5,
});
export const activities = style({
  display: "grid",
  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
  gap: 14,
  "@media": { "screen and (max-width: 900px)": { gridTemplateColumns: "1fr" } },
});
export const activity = style({
  display: "grid",
  gridTemplateColumns: "100px minmax(0,1fr)",
  gap: 14,
  padding: 14,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "white",
});
export const activityImage = style({
  minHeight: 110,
  borderRadius: 7,
  background: "linear-gradient(145deg,#d4a660,#6b4a2c)",
});
globalStyle(`${activity} h3`, { margin: "6px 0", fontSize: 16 });
globalStyle(`${activity} p`, {
  margin: 0,
  color: vars.color.muted,
  lineHeight: 1.45,
});
export const sideMap = style({ minHeight: 350 });
export const sideCard = style({
  margin: 16,
  padding: 20,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 8,
  background: "rgba(255,253,250,.95)",
});
export const quote = style({
  margin: "18px 0",
  padding: "20px 0",
  borderTop: `1px solid ${vars.color.line}`,
  borderBottom: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  textAlign: "center",
  lineHeight: 1.6,
});
export const support = style({ display: "grid", gap: 8 });
globalStyle(`${support} a`, {
  display: "grid",
  gridTemplateColumns: "minmax(0,1fr) auto",
  gap: 10,
  padding: "14px 0",
  borderBottom: `1px solid ${vars.color.line}`,
});
globalStyle(`${support} span`, {
  display: "grid",
  gap: 3,
  color: vars.color.muted,
});
globalStyle(`${support} strong`, { color: vars.color.ink });
