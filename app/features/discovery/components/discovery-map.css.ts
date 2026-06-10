import { globalStyle, style } from "@vanilla-extract/css";
export const section = style({ position: "relative", minWidth: 0, height: "100%", overflow: "hidden", background: "#e8ebe5", "@media": { "screen and (max-width: 900px)": { height: "calc(100svh - 76px)", order: -1 } } });
export const map = style({ position: "absolute", inset: 0 });
globalStyle(`${map}.maplibregl-map`, { width: "100%", height: "100%", background: "#e8ebe5" });
export const loading = style({ position: "absolute", inset: 0, zIndex: 400, display: "grid", placeItems: "center", background: "#e8ebe5" });
export const error = style({ position: "absolute", inset: 0, zIndex: 400, display: "grid", placeItems: "center", margin: 0, padding: 24, background: "#e8ebe5", color: "#7f1d1d", fontWeight: 700, textAlign: "center" });
export const searchArea = style({ position: "absolute", top: 24, left: "50%", zIndex: 500, transform: "translateX(-50%)", minHeight: 46, padding: "0 18px", border: 0, borderRadius: 999, background: "white", boxShadow: "0 12px 30px rgba(17,24,39,.13)", fontWeight: 700, cursor: "pointer" });
export const searchAreaActive = style({ background: "#1a1a2e", color: "white" });
