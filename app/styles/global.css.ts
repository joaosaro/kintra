import { globalStyle } from "@vanilla-extract/css";
import "./theme.css";

globalStyle("*", {
  boxSizing: "border-box",
});

globalStyle("html", {
  colorScheme: "light",
  fontFamily:
    '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  background: "#fffdfa",
});

globalStyle("body", {
  minWidth: "320px",
  minHeight: "100vh",
  margin: 0,
  color: "#111827",
  background:
    "radial-gradient(circle at 16% 0%, rgba(196, 223, 181, 0.22), transparent 32rem), linear-gradient(180deg, #fffdfa 0%, #f8f6f1 100%)",
});

globalStyle("button, input, textarea, select", {
  font: "inherit",
});

globalStyle("a", { color: "inherit", textDecoration: "none" });
globalStyle("button", { cursor: "pointer" });
globalStyle(":focus-visible", {
  outline: "3px solid rgba(45, 127, 147, 0.48)",
  outlineOffset: "3px",
});

globalStyle("pre", {
  maxWidth: "100%",
  overflowX: "auto",
  padding: "16px",
});

globalStyle("html", {
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      scrollBehavior: "auto",
    },
  },
});

globalStyle("*, *::before, *::after", {
  "@media": {
    "(prefers-reduced-motion: reduce)": {
      animationDuration: "0.01ms",
      animationIterationCount: "1",
      transitionDuration: "0.01ms",
    },
  },
});
