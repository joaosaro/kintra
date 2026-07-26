import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const page = style({
  minHeight: "100vh",
  background: vars.color.paper,
});

export const main = style({
  width: "min(100% - 36px, 1180px)",
  margin: "0 auto",
  padding: "clamp(44px, 7vw, 88px) 0 88px",
});

export const intro = style({
  display: "grid",
  gap: 18,
  marginBottom: 28,
});

export const eyebrow = style({
  margin: 0,
  color: vars.color.positive,
  fontSize: 13,
  fontWeight: 750,
  letterSpacing: ".12em",
  textTransform: "uppercase",
});

export const title = style({
  margin: 0,
  fontSize: "clamp(42px, 7vw, 72px)",
  fontWeight: 520,
  letterSpacing: "-.055em",
  lineHeight: 0.95,
});

export const description = style({
  maxWidth: 680,
  margin: 0,
  color: vars.color.muted,
  fontSize: 17,
  lineHeight: 1.6,
});

export const alerts = style({
  display: "grid",
  gap: 12,
  marginBottom: 22,
});

export const layout = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.6fr) minmax(300px, .8fr)",
  gap: 26,
  alignItems: "start",
  "@media": {
    "screen and (max-width: 960px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const card = style({
  border: `1px solid ${vars.color.line}`,
  borderRadius: 24,
  background: vars.color.white,
  boxShadow: "0 18px 44px rgba(17, 24, 39, 0.06)",
});

export const cardHeader = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 18,
  padding: "22px 24px 18px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 720px)": {
      display: "grid",
    },
  },
});

export const cardTitleGroup = style({
  display: "grid",
  gap: 6,
});

export const cardEyebrow = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const cardTitle = style({
  margin: 0,
  fontSize: 26,
  fontWeight: 600,
  letterSpacing: "-.03em",
});

export const cardDescription = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 14,
  lineHeight: 1.5,
});

export const filterForm = style({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) 180px auto",
  gap: 12,
  padding: "18px 24px 22px",
  borderBottom: `1px solid ${vars.color.line}`,
  "@media": {
    "screen and (max-width: 720px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const filterTitle = style({
  gridColumn: "1 / -1",
  margin: 0,
  color: vars.color.ink,
  fontSize: 15,
  fontWeight: 700,
});

export const field = style({
  display: "grid",
  gap: 7,
});

export const fieldLabel = style({
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: ".08em",
  textTransform: "uppercase",
});

export const input = style({
  minHeight: vars.control.md,
  width: "100%",
  padding: "0 14px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
});

export const select = style([
  input,
  {
    paddingRight: 36,
  },
]);

export const filterActions = style({
  display: "flex",
  alignItems: "end",
  gap: 10,
  "@media": {
    "screen and (max-width: 720px)": {
      alignItems: "stretch",
      justifyContent: "stretch",
    },
  },
});

export const clearFilters = style({
  display: "inline-flex",
  minHeight: vars.control.md,
  alignItems: "center",
  justifyContent: "center",
  padding: "0 12px",
  color: vars.color.muted,
  fontSize: 14,
  fontWeight: 700,
  textDecoration: "none",
  selectors: {
    "&:hover": {
      color: vars.color.ink,
      textDecoration: "underline",
    },
  },
});

export const directoryMeta = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,
  padding: "18px 24px",
  borderBottom: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  fontSize: 14,
});

export const tableWrap = style({
  overflowX: "auto",
});

export const table = style({
  width: "100%",
  borderCollapse: "collapse",
});

export const tableHeader = style({
  padding: "14px 24px",
  borderTop: `1px solid ${vars.color.line}`,
  borderBottom: `1px solid ${vars.color.line}`,
  color: vars.color.muted,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: ".08em",
  textAlign: "left",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
});

export const tableCell = style({
  padding: "18px 24px",
  borderBottom: `1px solid ${vars.color.line}`,
  verticalAlign: "top",
});

export const userCell = style({
  display: "grid",
  gap: 4,
});

export const primaryText = style({
  fontSize: 15,
  fontWeight: 650,
});

export const secondaryText = style({
  color: vars.color.muted,
  fontSize: 14,
  overflowWrap: "anywhere",
});

export const roleBadge = style({
  display: "inline-flex",
  alignItems: "center",
  minHeight: 30,
  padding: "0 12px",
  borderRadius: 999,
  background: vars.color.soft,
  fontSize: 13,
  fontWeight: 750,
});

export const rowForm = style({
  display: "grid",
  gap: 10,
});

export const rowActions = style({
  display: "grid",
  gap: 10,
  justifyItems: "start",
});

export const disabledNote = style({
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const emptyState = style({
  padding: "28px 24px 34px",
  color: vars.color.muted,
  fontSize: 15,
});

export const sidebar = style({
  display: "grid",
  gap: 18,
});

export const auditList = style({
  display: "grid",
});

export const auditItem = style({
  display: "grid",
  gap: 8,
  padding: "18px 22px",
  borderBottom: `1px solid ${vars.color.line}`,
});

export const auditHeadline = style({
  margin: 0,
  fontSize: 15,
  fontWeight: 650,
  lineHeight: 1.5,
});

export const auditMeta = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.5,
});

export const code = style({
  padding: "2px 8px",
  borderRadius: 999,
  background: vars.color.soft,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontSize: 12,
  fontWeight: 700,
});
