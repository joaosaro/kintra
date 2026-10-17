import { TextInput } from "~/components/ui/field";
import { EMAIL_CODE_LENGTH, normalizeCode } from "~/lib/auth/email-code";

import * as styles from "./email-code-form.css";

import type { InputHTMLAttributes, Ref } from "react";

export type EmailCodeInputProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "aria-describedby" | "aria-invalid" | "disabled" | "id"
> & {
  onChange: (code: string) => void;
  ref?: Ref<HTMLInputElement>;
  value: string;
};

export function EmailCodeInput({
  disabled,
  id,
  onChange,
  ref,
  value,
  ...props
}: EmailCodeInputProps) {
  return (
    <TextInput
      {...props}
      autoComplete="one-time-code"
      className={styles.codeInput}
      disabled={disabled}
      id={id}
      inputMode="numeric"
      // Room for pasted codes with spaces or dashes; the value keeps digits only.
      maxLength={EMAIL_CODE_LENGTH * 2}
      name="code"
      onChange={(event) => onChange(normalizeCode(event.currentTarget.value))}
      pattern="[0-9]*"
      placeholder={"·".repeat(EMAIL_CODE_LENGTH)}
      ref={ref}
      required
      type="text"
      value={value}
    />
  );
}
