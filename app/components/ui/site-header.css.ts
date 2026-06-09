import { style } from "@vanilla-extract/css";
import { vars } from "~/styles/theme.css";

export const header = style({
  position: "sticky",
  top: 0,
  zIndex: 1000,
  display: "grid",
  minHeight: "92px",
  gridTemplateColumns: "auto minmax(0, 1fr) auto",
  alignItems: "center",
  gap: vars.space.xl,
  padding: "0 40px",
  borderBottom: `1px solid ${vars.color.line}`,
  background: "rgba(255,253,250,.92)",
  backdropFilter: "blur(18px)",
  "@media": { "screen and (max-width: 900px)": { position: "relative", minHeight: "76px", gridTemplateColumns: "1fr auto", padding: "0 16px" } },
});
export const logo = style({ fontSize: "clamp(22px, 3vw, 32px)", fontWeight: 450, letterSpacing: "-.03em" });
export const tagline = style({ margin: 0, color: vars.color.muted, "@media": { "screen and (max-width: 900px)": { display: "none" } } });
export const nav = style({ display: "flex", alignItems: "center", gap: "26px", whiteSpace: "nowrap", "@media": { "screen and (max-width: 900px)": { gap: "18px" } } });
export const secondary = style({ "@media": { "screen and (max-width: 900px)": { display: "none" } } });
export const saved = style({ display: "inline-flex", alignItems: "center", gap: "7px" });
export const signIn = style({
  minHeight: 46,
  display: "inline-flex",
  alignItems: "center",
  padding: "0 20px",
  border: `1px solid ${vars.color.ink}`,
  borderRadius: 999,
  background: vars.color.ink,
  color: "#fff",
  fontWeight: 700,
  "@media": {
    "screen and (max-width: 620px)": {
      minHeight: 42,
      padding: "0 16px",
    },
  },
});
export const icon = style({ width: "18px", height: "18px" });
export const account = style({ position: "relative" });
export const accountSummary = style({
  display: "flex",
  alignItems: "center",
  gap: 10,
  cursor: "pointer",
  listStyle: "none",
  selectors: {
    "&::-webkit-details-marker": { display: "none" },
  },
});
export const avatarImage = style({
  width: 46,
  height: 46,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "50%",
  objectFit: "cover",
  "@media": { "screen and (max-width: 620px)": { width: 42, height: 42 } },
});
export const avatarFallback = style({
  width: 46,
  height: 46,
  display: "grid",
  placeItems: "center",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: "50%",
  background: "#fff",
  fontWeight: 750,
  "@media": { "screen and (max-width: 620px)": { width: 42, height: 42 } },
});
export const accountName = style({
  maxWidth: 150,
  overflow: "hidden",
  fontWeight: 650,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  "@media": { "screen and (max-width: 1100px)": { display: "none" } },
});
export const accountMenu = style({
  position: "absolute",
  top: "calc(100% + 12px)",
  right: 0,
  zIndex: 10,
  width: 240,
  padding: 12,
  border: `1px solid ${vars.color.line}`,
  borderRadius: 16,
  background: "#fffdfa",
  boxShadow: "0 18px 44px rgba(17, 24, 39, .14)",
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
  marginTop: 8,
  padding: "10px 8px",
  borderRadius: 10,
  fontWeight: 650,
  selectors: {
    "&:hover": { background: "#f3efe8" },
  },
});
export const signOut = style({
  width: "100%",
  marginTop: 2,
  padding: "10px 8px",
  border: 0,
  borderRadius: 10,
  background: "transparent",
  textAlign: "left",
  fontWeight: 650,
  cursor: "pointer",
  selectors: {
    "&:hover": { background: "#f3efe8" },
  },
});
