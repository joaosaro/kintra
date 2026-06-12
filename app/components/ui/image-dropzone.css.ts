import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const field = style({
  display: "grid",
  gap: 8,
  minWidth: 0,
});

export const label = style({
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 700,
});

export const hint = style({
  margin: 0,
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const dropzone = style({
  display: "grid",
  placeItems: "center",
  minHeight: 116,
  padding: 14,
  border: `1.5px dashed ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: "#fbfaf6",
  color: vars.color.muted,
  textAlign: "center",
  cursor: "pointer",
  transition: "border-color 140ms ease, background 140ms ease, color 140ms ease",
  selectors: {
    "&:hover": {
      borderColor: vars.color.positive,
      color: vars.color.ink,
    },
    "&:focus-within": {
      outline: `3px solid color-mix(in srgb, ${vars.color.positive} 24%, transparent)`,
      outlineOffset: 2,
    },
  },
});

export const compactDropzone = style([
  dropzone,
  {
    minHeight: 132,
    aspectRatio: "1",
    padding: 10,
  },
]);

export const active = style({
  borderColor: vars.color.positive,
  background: "#f2f7ed",
  color: vars.color.ink,
});

export const rejected = style({
  borderColor: "#a33c24",
  background: "#fff7f4",
});

export const disabled = style({
  cursor: "not-allowed",
  opacity: 0.62,
});

export const hiddenInput = style({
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

export const prompt = style({
  display: "grid",
  justifyItems: "center",
  gap: 7,
  fontSize: 13,
  lineHeight: 1.35,
});

export const promptStrong = style({
  color: vars.color.ink,
  fontWeight: 750,
});

export const icon = style({
  width: 23,
  height: 23,
});

export const logoPreview = style({
  position: "relative",
  display: "grid",
  placeItems: "center",
  width: "100%",
  height: "100%",
  minHeight: 108,
});

globalStyle(`${logoPreview} img`, {
  width: "100%",
  height: "100%",
  maxHeight: 118,
  objectFit: "contain",
  borderRadius: 6,
});

export const overlayAction = style({
  position: "absolute",
  right: 4,
  bottom: 4,
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  minHeight: 34,
  padding: "5px 9px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: 6,
  background: "rgba(255,255,255,.94)",
  color: vars.color.ink,
  font: "inherit",
  fontSize: 12,
  fontWeight: 700,
  cursor: "pointer",
});

export const error = style({
  margin: 0,
  color: "#a33c24",
  fontSize: 13,
  fontWeight: 650,
});

export const gallery = style({
  display: "grid",
  gridTemplateColumns: "repeat(3,minmax(0,1fr))",
  gap: 12,
  "@media": {
    "screen and (max-width: 640px)": {
      gridTemplateColumns: "1fr",
    },
  },
});

export const photoCard = style({
  display: "grid",
  gridTemplateRows: "auto auto",
  minWidth: 0,
  overflow: "hidden",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: "#fff",
  transition: "box-shadow 140ms ease, transform 140ms ease",
});

export const dragging = style({
  zIndex: 2,
  boxShadow: "0 12px 30px rgba(33,45,29,.18)",
});

export const photoImage = style({
  width: "100%",
  aspectRatio: "4 / 3",
  objectFit: "cover",
  background: "#f1efe7",
});

export const photoActions = style({
  display: "grid",
  gridTemplateColumns: "auto minmax(0,1fr) auto",
  alignItems: "center",
  gap: 8,
  padding: 8,
});

export const filename = style({
  minWidth: 0,
  overflow: "hidden",
  color: vars.color.ink,
  fontSize: 12,
  fontWeight: 650,
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const iconButton = style({
  display: "inline-grid",
  placeItems: "center",
  width: 34,
  height: 34,
  padding: 0,
  border: 0,
  borderRadius: 6,
  background: "transparent",
  color: vars.color.muted,
  cursor: "pointer",
  touchAction: "none",
  selectors: {
    "&:hover": { background: "#f2f0e8", color: vars.color.ink },
    "&:focus-visible": {
      outline: `2px solid ${vars.color.positive}`,
      outlineOffset: 1,
    },
  },
});

globalStyle(`${iconButton} svg`, {
  width: 18,
  height: 18,
});

export const visuallyHidden = style({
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
