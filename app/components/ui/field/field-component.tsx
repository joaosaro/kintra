import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";

import * as styles from "./field.css";

type FieldProps = {
  children: ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;
  label: ReactNode;
  after?: ReactNode;
  error?: ReactNode;
  hint?: ReactNode;
  hideLabel?: boolean;
  required?: boolean;
};

export function Field({ after, children, error, hint, label, required = false }: FieldProps) {
  const generatedId = useId();
  const controlId = children.props.id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const describedBy =
    [children.props["aria-describedby"], hint || error ? descriptionId : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id: controlId,
        "aria-describedby": describedBy,
        "aria-invalid": Boolean(error) || children.props["aria-invalid"],
      })
    : children;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
        {required ? <span className={styles.required}> *</span> : null}
      </label>
      {control}
      {after}
      {error || hint ? (
        <span className={error ? styles.error : styles.hint} id={descriptionId}>
          {error ?? hint}
        </span>
      ) : null}
    </div>
  );
}
