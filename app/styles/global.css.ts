import { globalStyle } from "@vanilla-extract/css";

globalStyle("*", {
  boxSizing: "border-box",
});

globalStyle("html", {
  colorScheme: "light",
  fontFamily:
    '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  background: "#e8eee7",
});

globalStyle("body", {
  minWidth: "320px",
  minHeight: "100vh",
  margin: 0,
  background:
    "radial-gradient(circle at 15% 15%, rgba(255, 252, 226, 0.9), transparent 35%), radial-gradient(circle at 85% 85%, rgba(167, 199, 176, 0.75), transparent 38%), #e8eee7",
});

globalStyle("button, input, textarea, select", {
  font: "inherit",
});

globalStyle("pre", {
  maxWidth: "100%",
  overflowX: "auto",
  padding: "16px",
});
