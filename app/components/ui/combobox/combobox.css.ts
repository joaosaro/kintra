import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

import { control } from "../field/field.css";

export const root = style({
  display: "grid",
  gap: 10,
});

export const chips = style({
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
});

export const controlWrap = style({
  position: "relative",
});

export const input = style([control]);

export const list = style({
  position: "absolute",
  top: "calc(100% + 4px)",
  right: 0,
  left: 0,
  zIndex: zIndex.formDropdown,
  maxHeight: 240,
  margin: 0,
  padding: "6px 0",
  overflowY: "auto",
  border: `1px solid ${vars.color.lineStrong}`,
  borderRadius: vars.radius.control,
  background: vars.color.white,
  boxShadow: "0 4px 16px rgba(0,0,0,.10)",
  listStyle: "none",
});

export const option = style({
  display: "block",
  width: "100%",
  padding: "10px 14px",
  border: 0,
  background: "transparent",
  color: vars.color.ink,
  font: "inherit",
  fontSize: 14,
  textAlign: "left",
  selectors: {
    "&:hover": {
      background: vars.color.soft,
    },
    '&[data-highlighted="true"]': {
      background: vars.color.soft,
    },
  },
});

export const optionDescription = style({
  display: "block",
  marginTop: 3,
  color: vars.color.muted,
  fontSize: 12,
});

export const create = style({
  color: vars.color.muted,
  fontStyle: "italic",
});

export const empty = style({
  margin: 0,
  padding: "12px 14px",
  color: vars.color.muted,
  fontSize: 13,
});
