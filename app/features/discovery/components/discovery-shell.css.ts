import { style } from "@vanilla-extract/css";
export const page = style({ minHeight: "100vh" });
export const shell = style({ display: "grid", gridTemplateColumns: "minmax(420px,45vw) minmax(0,1fr)", "@media": { "screen and (max-width: 900px)": { gridTemplateColumns: "1fr" } } });
