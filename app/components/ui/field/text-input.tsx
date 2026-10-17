import * as styles from "./field.css";

import type { ComponentProps } from "react";

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input {...props} className={[styles.control, className ?? ""].filter(Boolean).join(" ")} />
  );
}
