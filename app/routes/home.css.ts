import { style } from "@vanilla-extract/css";

export const page = style({
  display: "grid",
  minHeight: "100vh",
  placeItems: "center",
  padding: "32px",
});

export const card = style({
  width: "min(720px, 100%)",
  padding: "clamp(32px, 7vw, 72px)",
  border: "1px solid rgba(112, 138, 118, 0.3)",
  borderRadius: "28px",
  background: "rgba(249, 248, 242, 0.82)",
  boxShadow: "0 30px 80px rgba(35, 51, 39, 0.12)",
  backdropFilter: "blur(18px)",
});

export const eyebrow = style({
  margin: "0 0 20px",
  color: "#426b4b",
  fontSize: "0.75rem",
  fontWeight: 700,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
});

export const heading = style({
  maxWidth: "600px",
  margin: 0,
  color: "#17291d",
  fontSize: "clamp(2.5rem, 7vw, 5rem)",
  fontWeight: 600,
  letterSpacing: "-0.055em",
  lineHeight: 0.96,
});

export const subtitle = style({
  maxWidth: "600px",
  margin: "28px 0 0",
  color: "#4f6254",
  fontSize: "clamp(1rem, 2vw, 1.2rem)",
  lineHeight: 1.65,
});

export const badge = style({
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  marginTop: "32px",
  padding: "10px 14px",
  border: "1px solid rgba(66, 107, 75, 0.22)",
  borderRadius: "999px",
  color: "#31563a",
  background: "rgba(218, 232, 218, 0.55)",
  fontSize: "0.875rem",
  fontWeight: 600,
});

export const statusDot = style({
  width: "8px",
  height: "8px",
  borderRadius: "50%",
  background: "#5b9667",
  boxShadow: "0 0 0 4px rgba(91, 150, 103, 0.14)",
});

export const featureList = style({
  display: "grid",
  gap: "12px",
  margin: "36px 0 0",
  padding: 0,
  listStyle: "none",
});

export const feature = style({
  paddingTop: "12px",
  borderTop: "1px solid rgba(112, 138, 118, 0.2)",
  color: "#314537",
  fontSize: "0.95rem",
});
