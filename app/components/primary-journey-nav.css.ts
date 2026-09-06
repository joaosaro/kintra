import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const nav = style({
  display: "inline-grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  width: "min(100%, 330px)",
  padding: 4,
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.soft,
});

const linkBase = style({
  display: "grid",
  placeItems: "center",
  minHeight: 40,
  padding: "8px 16px",
  borderRadius: `calc(${vars.radius.control} - 2px)`,
  color: vars.color.muted,
  fontSize: 15,
  fontWeight: 750,
  lineHeight: 1.15,
  textDecoration: "none",
  selectors: {
    "&:focus-visible": {
      outline: `2px solid ${vars.color.info}`,
      outlineOffset: 2,
    },
  },
});

export const link = styleVariants({
  inactive: [
    linkBase,
    {
      selectors: {
        "&:hover": {
          color: vars.color.ink,
          background: vars.color.white,
        },
      },
    },
  ],
  active: [
    linkBase,
    {
      color: vars.color.ink,
      background: vars.color.white,
      boxShadow: "0 1px 4px rgba(17, 24, 39, 0.12)",
    },
  ],
});

globalStyle(`${nav} a`, {
  minWidth: 0,
});
