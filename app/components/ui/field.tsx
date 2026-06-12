import {
  cloneElement,
  isValidElement,
  useId,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

import * as styles from "./field.css";

type FieldProps = {
  after?: ReactNode;
  children: ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;
  error?: ReactNode;
  hint?: ReactNode;
  label: ReactNode;
  required?: boolean;
};

export function Field({ after, children, error, hint, label, required = false }: FieldProps) {
  const generatedId = useId();
  const controlId = children.props.id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const describedBy = [children.props["aria-describedby"], hint || error ? descriptionId : ""]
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
        {required && <span className={styles.required}> *</span>}
      </label>
      {control}
      {after}
      {(error || hint) && (
        <span className={error ? styles.error : styles.hint} id={descriptionId}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[styles.control, className ?? ""].filter(Boolean).join(" ")}
    />
  );
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={[styles.control, styles.textArea, className ?? ""].filter(Boolean).join(" ")}
    />
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={[styles.control, className ?? ""].filter(Boolean).join(" ")}
    />
  );
}
