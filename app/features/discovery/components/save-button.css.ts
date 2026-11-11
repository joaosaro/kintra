import { globalStyle, style } from "@vanilla-extract/css";

export const save = style({
  position: "relative",
  zIndex: 1,
  alignSelf: "center",
  border: 0,
  background: "transparent",
  cursor: "pointer",
  padding: 0,
});

globalStyle(`${save} svg`, {
  width: 18,
});

export const saveActive = style({});

globalStyle(`${saveActive} svg`, {
  fill: "currentColor",
});
