import { useEffect, useRef, useState } from "react";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Field, TextArea, TextInput } from "~/components/ui/field";
import { translate } from "~/lib/i18n";
import {
  errorReportMessageMaxLength,
  errorReportMessageMinLength,
  toErrorReportPath,
} from "~/lib/support/error-report";

import * as styles from "./error-report-form.css";

import type { FormEvent } from "react";
import type { SupportedLocale } from "~/lib/i18n";
import type { ErrorReportFailure, ErrorReportResult } from "~/lib/support/error-report";

const endpoint = "/api/error-report";
// Slightly above the form guard's minimum fill time, so quick but genuine
// reports are delayed instead of silently dropped as bot traffic.
const minimumSendDelayMs = 3_500;

type ErrorReportFormProps = {
  errorMessage?: string;
  errorName?: string;
  locale: SupportedLocale;
  pathname: string;
  status: number;
};

type SendState = "idle" | "sending" | "sent" | ErrorReportFailure;

const failureMessages = {
  expired: "This form expired. Please write your message again.",
  failed: "Could not send your report. Please try again.",
  invalid: "Write a message of at least 10 characters and check the email address.",
  links: "Messages can include at most 3 links.",
  "rate-limited": "Too many reports were sent recently. Wait an hour and try again.",
  unavailable: "Error reports are not configured yet.",
} as const satisfies Record<ErrorReportFailure, string>;

async function waitForMinimumFillTime(tokenReceivedAt: number) {
  const wait = tokenReceivedAt + minimumSendDelayMs - Date.now();

  if (wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
}

/**
 * Lets visitors email a bug report from the 500 page. It talks to the resource
 * route with plain fetch instead of a fetcher so sending does not revalidate the
 * loaders that just failed.
 */
export function ErrorReportForm({
  errorMessage,
  errorName,
  locale,
  pathname,
  status,
}: ErrorReportFormProps) {
  const path = toErrorReportPath(pathname);
  const occurredAt = useRef<string | null>(null);
  const tokenReceivedAt = useRef(0);
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<SendState>("idle");

  useEffect(() => {
    occurredAt.current ??= new Date().toISOString();

    fetch(endpoint, { headers: { Accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { token?: string } | null) => {
        if (data?.token) {
          tokenReceivedAt.current = Date.now();
          setToken(data.token);
        } else {
          setState("unavailable");
        }
      })
      .catch(() => setState("failed"));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    formData.set("formToken", token ?? "");
    formData.set("path", path);
    formData.set("status", String(status));
    formData.set("locale", locale);
    formData.set("occurredAt", occurredAt.current ?? "");
    formData.set("errorName", errorName ?? "");
    formData.set("errorMessage", errorMessage ?? "");
    setState("sending");

    await waitForMinimumFillTime(tokenReceivedAt.current);

    try {
      const response = await fetch(endpoint, { body: formData, method: "post" });
      const result = (await response.json()) as ErrorReportResult;

      setState(result.ok ? "sent" : result.reason);
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <Alert className={styles.container} tone="success">
        {translate(locale, "Thanks. Your report was sent to the Kintrae team.")}
      </Alert>
    );
  }

  return (
    <section className={styles.container} aria-labelledby="error-report-title">
      <h2 className={styles.heading} id="error-report-title">
        {translate(locale, "Report this problem")}
      </h2>
      <form className={styles.form} onSubmit={handleSubmit}>
        <p className={styles.intro}>
          {translate(
            locale,
            "Tell us what you were doing. We'll include the page address and error details.",
          )}
        </p>
        <label className={styles.honeypot} aria-hidden="true">
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
        <Field label={translate(locale, "What happened?")} required>
          <TextArea
            name="message"
            defaultValue={translate(locale, "I ran into an error on {{path}}. I was trying to ", {
              path,
            })}
            required
            minLength={errorReportMessageMinLength}
            maxLength={errorReportMessageMaxLength}
            rows={5}
          />
        </Field>
        <Field
          label={translate(locale, "Your email (optional)")}
          hint={translate(locale, "Only if you'd like us to follow up.")}
        >
          <TextInput name="email" type="email" autoComplete="email" maxLength={254} />
        </Field>
        {state !== "idle" && state !== "sending" ? (
          <Alert tone="error">{translate(locale, failureMessages[state])}</Alert>
        ) : null}
        <div>
          <Button type="submit" variant="primary" disabled={!token} loading={state === "sending"}>
            {translate(locale, "Send report")}
          </Button>
        </div>
      </form>
    </section>
  );
}
