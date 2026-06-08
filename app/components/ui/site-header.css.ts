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
export const avatar = style({ width: "52px", height: "52px", border: `1px solid ${vars.color.lineStrong}`, borderRadius: "50%", background: "white", "@media": { "screen and (max-width: 620px)": { width: "42px", height: "42px" } } });
export const icon = style({ width: "18px", height: "18px" });
