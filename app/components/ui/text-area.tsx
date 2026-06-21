import * as styles from "./field.css";

import type { TextareaHTMLAttributes } from "react";

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[styles.control, styles.textArea, className ?? ""].filter(Boolean).join(" ")}
    />
  );
}
