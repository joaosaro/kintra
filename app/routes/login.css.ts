import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100svh",
  display: "grid",
  placeItems: "center",
  padding: 24,
  background: `radial-gradient(circle at 12% 18%, ${vars.color.accentSoft}, transparent 32%), ${vars.color.soft}`,
});

export const card = style({
  width: "min(100%, 480px)",
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: 28,
  background: `color-mix(in srgb, ${vars.color.paper} 96%, transparent)`,
  boxShadow: "0 28px 80px rgba(24, 24, 24, .14)",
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
  color: vars.color.accent,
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
  border: `1px solid color-mix(in srgb, ${vars.color.danger} 30%, transparent)`,
  borderRadius: 12,
  background: vars.color.dangerSoft,
  color: vars.color.danger,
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
  background: vars.color.white,
  color: vars.color.ink,
  fontWeight: 750,
  boxShadow: "0 8px 22px rgba(24, 24, 24, .08)",
  selectors: {
    "&:hover": {
      transform: "translateY(-1px)",
      boxShadow: "0 12px 26px rgba(24, 24, 24, .12)",
    },
  },
});

export const googleMark = style({
  width: 26,
  height: 26,
  display: "grid",
  placeItems: "center",
  borderRadius: "50%",
  background: "conic-gradient(from -45deg, #4285f4 0 25%, #34a853 0 50%, #fbbc05 0 75%, #ea4335 0)",
  color: vars.color.white,
  fontWeight: 850,
});

export const discord = style([
  google,
  {
    marginTop: 0,
  },
]);

export const discordMark = style([
  googleMark,
  {
    background: "#5865f2",
  },
]);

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

export const divider = style({
  display: "flex",
  alignItems: "center",
  gap: 12,
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  selectors: {
    "&::before, &::after": {
      content: '""',
      flex: 1,
      borderTop: `1px solid ${vars.color.line}`,
    },
  },
});
