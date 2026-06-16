import { style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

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
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "1fr",
      flex: "none",
      overflow: "visible",
    },
  },
});
export const paneWrapper = style({
  display: "contents",
});
export const mobileHidden = style({
  "@media": {
    "screen and (max-width: 900px)": { display: "none" },
  },
});
export const toggleButton = style({
  display: "none",
  "@media": {
    "screen and (max-width: 900px)": {
      display: "flex",
      alignItems: "center",
      gap: 8,
      position: "fixed",
      bottom: "calc(20px + env(safe-area-inset-bottom))",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: zIndex.fab,
      padding: "13px 24px",
      background: vars.color.ink,
      color: vars.color.paper,
      border: 0,
      borderRadius: vars.radius.round,
      fontFamily: "inherit",
      fontSize: 15,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow: "0 4px 20px rgba(0,0,0,.30)",
      whiteSpace: "nowrap",
    },
  },
});
