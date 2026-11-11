import { style, styleVariants } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";
import { zIndex } from "~/styles/z-index";

const base = style({
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: zIndex.navigationProgress,
  width: "100%",
  height: "3px",
  background: vars.color.accent,
  transformOrigin: "left",
  pointerEvents: "none",
});

// Loading creeps towards 80% and slows down; done snaps to full and fades out.
export const bar = styleVariants({
  idle: [
    base,
    {
      opacity: 0,
      transform: "scaleX(0)",
    },
  ],
  loading: [
    base,
    {
      opacity: 1,
      transform: "scaleX(0.8)",
      transition: "transform 8s cubic-bezier(0.1, 0.7, 0.2, 1)",
      "@media": {
        "(prefers-reduced-motion: reduce)": {
          transform: "scaleX(1)",
          transition: "none",
        },
      },
    },
  ],
  done: [
    base,
    {
      opacity: 0,
      transform: "scaleX(1)",
      transition: "transform 200ms ease-out, opacity 300ms ease 200ms",
      "@media": {
        "(prefers-reduced-motion: reduce)": {
          transition: "none",
        },
      },
    },
  ],
});
