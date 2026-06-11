import type { HTMLAttributes } from "react";
import * as styles from "./alert.css";

export function Alert({
  className,
  role,
  tone = "info",
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: keyof typeof styles.tones }) {
  return (
    <div
      {...props}
      className={[styles.alert, styles.tones[tone], className ?? ""].filter(Boolean).join(" ")}
      role={role ?? (tone === "error" ? "alert" : "status")}
    />
  );
}
