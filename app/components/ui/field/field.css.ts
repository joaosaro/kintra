import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const field = style({
  display: "grid",
  gap: 7,
});

export const label = style({
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 650,
});

export const required = style({
  color: vars.color.danger,
});

export const hint = style({
  color: vars.color.muted,
  fontSize: 13,
  lineHeight: 1.45,
});

export const error = style({
  color: vars.color.danger,
  fontSize: 13,
  fontWeight: 600,
  lineHeight: 1.45,
});

export const control = style({
  width: "100%",
  minHeight: vars.control.md,
  padding: "10px 13px",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.ink,
  font: "inherit",
  selectors: {
    "&:disabled": {
      background: vars.color.soft,
      color: vars.color.muted,
      cursor: "not-allowed",
    },
    "&[readonly]": {
      background: vars.color.soft,
      borderColor: vars.color.line,
      cursor: "default",
      fontWeight: 650,
    },
    '&[aria-invalid="true"]': {
      borderColor: vars.color.danger,
    },
  },
});

export const textArea = style({
  minHeight: 112,
  resize: "vertical",
  lineHeight: 1.5,
});

globalStyle(`${control}::placeholder`, {
  color: vars.color.muted,
});
