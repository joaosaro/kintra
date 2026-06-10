import { style } from "@vanilla-extract/css";
export const page = style({
  height: "100svh",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": { height: "auto", minHeight: "100svh", overflow: "visible" },
  },
});
export const shell = style({
  flex: 1,
  minHeight: 0,
  display: "grid",
  gridTemplateColumns: "minmax(420px,45vw) minmax(0,1fr)",
  overflow: "hidden",
  "@media": {
    "screen and (max-width: 900px)": { gridTemplateColumns: "1fr", flex: "none", overflow: "visible" },
  },
});
