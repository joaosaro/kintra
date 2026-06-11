import { createGlobalTheme } from "@vanilla-extract/css";

export const vars = createGlobalTheme(":root", {
  color: {
    ink: "#111827",
    muted: "#667085",
    paper: "#fffdfa",
    white: "#ffffff",
    soft: "#f6f4ef",
    line: "rgba(17, 24, 39, 0.12)",
    lineStrong: "rgba(17, 24, 39, 0.18)",
    positive: "#3e7c38",
    positiveSoft: "#f0f7ef",
    danger: "#a33c24",
    dangerSoft: "#fff2ee",
    warning: "#8a5a12",
    warningSoft: "#fff7e6",
    info: "#2d6f82",
    infoSoft: "#edf8fb",
  },
  radius: { control: "8px", round: "999px" },
  shadow: { floating: "0 18px 50px rgba(17, 24, 39, 0.12)" },
  space: { xs: "4px", sm: "8px", md: "16px", lg: "24px", xl: "40px" },
  control: { sm: "34px", md: "42px", lg: "48px" },
  font: { label: "650", strong: "750" },
});
