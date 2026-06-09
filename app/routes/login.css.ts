import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100svh",
  display: "grid",
  placeItems: "center",
  padding: 24,
  background:
    "radial-gradient(circle at 12% 18%, rgba(196,223,181,.7), transparent 32%), #f7f3ec",
});

export const card = style({
  width: "min(100%, 480px)",
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 28,
  background: "rgba(255, 253, 250, .96)",
  boxShadow: "0 28px 80px rgba(35, 45, 38, .14)",
});

export const logo = style({
  display: "flex",
  alignItems: "center",
  padding: "20px 28px",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const logoImage = style({
  height: 64,
  width: "auto",
  display: "block",
});

export const content = style({
  display: "grid",
  gap: 18,
  padding: "40px 36px 36px",
  "@media": {
    "screen and (max-width: 520px)": {
      padding: "32px 24px 28px",
    },
  },
});

export const eyebrow = style({
  margin: 0,
  color: "#3e7c38",
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".1em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(32px, 8vw, 48px)",
  fontWeight: 550,
  letterSpacing: "-.045em",
  lineHeight: 1,
});

export const description = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 17,
  lineHeight: 1.55,
});

export const error = style({
  margin: 0,
  padding: 14,
  border: "1px solid #e6b8b8",
  borderRadius: 12,
  background: "#fff1f1",
  color: "#8b2525",
  lineHeight: 1.45,
});

export const google = style({
  minHeight: 54,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  marginTop: 6,
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 999,
  background: "#fff",
  color: vars.color.ink,
  fontWeight: 750,
  boxShadow: "0 8px 22px rgba(17, 24, 39, .08)",
  selectors: {
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 12px 26px rgba(17, 24, 39, .12)",
    },
  },
});

export const googleMark = style({
  width: 26,
  height: 26,
  display: "grid",
  placeItems: "center",
  borderRadius: "50%",
  background:
    "conic-gradient(from -45deg, #4285f4 0 25%, #34a853 0 50%, #fbbc05 0 75%, #ea4335 0)",
  color: "#fff",
  fontWeight: 850,
});

export const privacy = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.5,
  textAlign: "center",
});

export const back = style({
  justifySelf: "center",
  color: vars.color.muted,
  textDecoration: "underline",
  textUnderlineOffset: 4,
});
