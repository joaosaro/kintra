import { style } from "@vanilla-extract/css";

export const mark = style({
  display: "inline-grid",
  width: "52px",
  height: "52px",
  flex: "0 0 auto",
  placeItems: "center",
  borderRadius: "50%",
  color: "var(--category-fg)",
  background: "var(--category-bg)",
});

export const glyph = style({
  width: "28px",
  height: "28px",
});
