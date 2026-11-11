import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const button = style({
  display: "inline-flex",
  width: "max-content",
  maxWidth: "100%",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  gap: vars.space.sm,
  border: "1px solid transparent",
  borderRadius: vars.radius.control,
  fontWeight: 700,
  lineHeight: 1,
  textAlign: "center",
  textDecoration: "none",
  transition:
    "background 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease, transform 90ms ease",
  selectors: {
    "&:not(:disabled):not([aria-disabled='true']):active": {
      transform: "translateY(1px)",
    },
    "&:disabled": {
      cursor: "not-allowed",
      opacity: 0.52,
    },
    "&[aria-disabled='true']": {
      cursor: "not-allowed",
      opacity: 0.52,
    },
  },
});

globalStyle(`${button} svg`, {
  width: 16,
  height: 16,
  flex: "0 0 16px",
});

export const variants = styleVariants({
  primary: {
    background: vars.color.ink,
    color: vars.color.white,
    selectors: {
      "&:not(:disabled):not([aria-disabled='true']):hover": {
        background: vars.color.accent,
      },
      "&:not(:disabled):not([aria-disabled='true']):active": {
        background: vars.color.accentStrong,
      },
    },
  },
  secondary: {
    borderColor: vars.color.lineStrong,
    background: vars.color.white,
    color: vars.color.ink,
    selectors: {
      "&:not(:disabled):not([aria-disabled='true']):hover": {
        borderColor: vars.color.ink,
        background: vars.color.soft,
      },
      "&:not(:disabled):not([aria-disabled='true']):active": {
        borderColor: vars.color.ink,
        background: vars.color.soft,
      },
    },
  },
  quiet: {
    background: "transparent",
    color: vars.color.muted,
    selectors: {
      "&:not(:disabled):not([aria-disabled='true']):hover": {
        background: vars.color.soft,
        color: vars.color.ink,
      },
      "&:not(:disabled):not([aria-disabled='true']):active": {
        background: vars.color.soft,
        color: vars.color.ink,
      },
    },
  },
  danger: {
    background: vars.color.danger,
    color: vars.color.white,
    selectors: {
      "&:not(:disabled):not([aria-disabled='true']):hover": {
        background: "#7f2d1b",
      },
      "&:not(:disabled):not([aria-disabled='true']):active": {
        background: "#662314",
      },
    },
  },
});

export const sizes = styleVariants({
  sm: {
    minHeight: vars.control.sm,
    padding: "0 12px",
    fontSize: 13,
  },
  md: {
    minHeight: vars.control.md,
    padding: "0 16px",
    fontSize: 14,
  },
  lg: {
    minHeight: vars.control.lg,
    padding: "0 20px",
    fontSize: 15,
  },
});

export const fullWidth = style({
  width: "100%",
});

export const iconOnly = style({
  width: vars.control.md,
  padding: 0,
});

export const spinner = style({
  width: 14,
  height: 14,
  border: "2px solid currentColor",
  borderRightColor: "transparent",
  borderRadius: "50%",
  animation: "spin 700ms linear infinite",
});
