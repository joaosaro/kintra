import * as styles from "./field.css";

import type { InputHTMLAttributes } from "react";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input {...props} className={[styles.control, className ?? ""].filter(Boolean).join(" ")} />
  );
}
