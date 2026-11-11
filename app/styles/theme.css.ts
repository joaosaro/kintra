import { createGlobalTheme } from "@vanilla-extract/css";

/**
 * Design-system tokens — the single source of truth for colour, type and
 * spacing. Change a value here and it updates everywhere (components reference
 * these custom properties, never raw hex). Brand palette: near-white + ink with
 * a single coral accent ("common ground"). See app/components/brand.
 */
export const palette = {
  // Brand neutrals
  ink: "#181818",
  muted: "#6B6B6B",
  paper: "#FDFDFC",
  white: "#ffffff",
  soft: "#F2F0EB",
  line: "rgba(24, 24, 24, 0.12)",
  lineStrong: "rgba(24, 24, 24, 0.18)",
  // Brand accent — the single coral
  accent: "#F0533C",
  accentStrong: "#C23D2A",
  accentSoft: "#FDECE8",
  overlap: "#5A241A",
  // Semantic states
  positive: "#3e7c38",
  positiveSoft: "#f0f7ef",
  danger: "#a33c24",
  dangerSoft: "#fff2ee",
  warning: "#8a5a12",
  warningSoft: "#fff7e6",
  info: "#2d6f82",
  infoSoft: "#edf8fb",
} as const;

/**
 * Skin and hair tones for the illustrated people in onboarding scenes. Raw hex
 * because they are SVG fills only; they are not part of the UI palette.
 */
export const illustrationTones = {
  skin: {
    porcelain: "#F6DDCC",
    fair: "#EFCFB6",
    light: "#E5BB9B",
    lightMedium: "#D6A47F",
    lightBrown: "#C08B64",
    medium: "#9C6644",
    brown: "#7A4A2E",
    deep: "#5A3420",
  },
  hair: {
    blonde: "#E2B85C",
    darkBlonde: "#C99A45",
    auburn: "#8C3B22",
    brown: "#6B4226",
    darkBrown: "#3B2417",
    black: "#181818",
    gray: "#B9B4AC",
  },
} as const;

/**
 * Raw hex values from `palette` are for places that cannot read CSS custom
 * properties (e.g. MapLibre paint properties). Styles should use `vars`.
 */
export const vars = createGlobalTheme(":root", {
  color: palette,
  radius: {
    control: "8px",
    round: "999px",
  },
  shadow: {
    floating: "0 18px 50px rgba(24, 24, 24, 0.12)",
  },
  space: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "40px",
  },
  control: {
    sm: "34px",
    md: "42px",
    lg: "48px",
  },
  font: {
    label: "650",
    strong: "750",
    brand: '"Jost", "Futura", "Avenir Next", Inter, system-ui, sans-serif',
  },
});
