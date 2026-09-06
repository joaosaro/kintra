import { globalStyle, style } from "@vanilla-extract/css";

import { vars } from "~/styles/theme.css";

export const list = style({
  padding: "0 28px 80px",
  "@media": {
    "screen and (max-width: 620px)": { padding: "0 16px" },
  },
});

export const loading = style({
  display: "grid",
  gap: 10,
  padding: "18px 28px",
  color: vars.color.muted,
  fontSize: 13,
});

globalStyle(`${loading} > span`, {
  display: "block",
  height: 92,
  borderRadius: vars.radius.control,
  background: `linear-gradient(90deg, ${vars.color.soft}, ${vars.color.white}, ${vars.color.soft})`,
  backgroundSize: "200% 100%",
  animation: "pulse 1.4s ease-in-out infinite",
});
