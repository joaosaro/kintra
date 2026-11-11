import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const nav = style({
  display: "inline-grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: 8,
  width: "100%",
});

const linkBase = style({
  display: "flex",
  minWidth: 0,
  minHeight: 68,
  alignItems: "center",
  gap: 10,
  boxSizing: "border-box",
  padding: "10px 11px",
  border: `1px solid ${vars.color.line}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  color: vars.color.muted,
  textDecoration: "none",
  transition: "border-color 140ms ease, background 140ms ease, box-shadow 140ms ease",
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
          borderColor: vars.color.lineStrong,
          boxShadow: "0 4px 14px rgba(24, 24, 24, 0.06)",
        },
      },
    },
  ],
  active: [
    linkBase,
    {
      color: vars.color.ink,
      borderColor: "currentColor",
      boxShadow: "0 5px 18px rgba(24, 24, 24, 0.09)",
    },
  ],
});

export const tone = styleVariants({
  communities: {
    selectors: {
      "&[aria-current='page']": {
        color: vars.color.accent,
        background: vars.color.accentSoft,
      },
    },
  },
  ideas: {
    selectors: {
      "&[aria-current='page']": {
        color: vars.color.warning,
        background: vars.color.warningSoft,
      },
    },
  },
});

export const icon = style({
  width: 31,
  height: 31,
  flex: "0 0 31px",
  display: "grid",
  placeItems: "center",
  borderRadius: 7,
  background: vars.color.soft,
  color: vars.color.ink,
  "@media": {
    // Two tiles side by side leave too little room for icon and title on the
    // narrowest phones; drop the icon so the title is not clipped.
    "screen and (max-width: 400px)": {
      display: "none",
    },
  },
});

globalStyle(`${icon} svg`, {
  width: 18,
  height: 18,
});

globalStyle(`${tone.communities}[aria-current='page'] ${icon}`, {
  background: `color-mix(in srgb, ${vars.color.accent} 13%, transparent)`,
  color: vars.color.accent,
});

globalStyle(`${tone.ideas}[aria-current='page'] ${icon}`, {
  background: "rgba(138, 90, 18, 0.13)",
  color: vars.color.warning,
});

export const copy = style({
  minWidth: 0,
  display: "grid",
  gap: 3,
  color: vars.color.muted,
});

globalStyle(`${copy} strong`, {
  color: vars.color.ink,
  fontSize: 14,
  fontWeight: 750,
  lineHeight: 1.1,
});

globalStyle(`${copy} > span`, {
  fontSize: 11,
  lineHeight: 1.25,
});

globalStyle(`${link.active} ${copy} > span`, {
  color: "currentColor",
});
