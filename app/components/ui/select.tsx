import * as styles from "./field.css";

import type { SelectHTMLAttributes } from "react";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={[styles.control, className ?? ""].filter(Boolean).join(" ")} />
  );
}
