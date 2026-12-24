import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";

import { Button } from "~/components/ui/button";
import { Field, TextInput } from "~/components/ui/field";
import {
  isCompleteCode,
  isValidEmail,
  normalizeEmail,
  RESEND_COOLDOWN_SECONDS,
  type EmailCodeActionData,
  type EmailCodeFailureReason,
} from "~/lib/auth/email-code";

import * as styles from "./email-code-form.css";
import { EmailCodeInput } from "./email-code-input";

import type { TFunction } from "i18next";

type EmailCodeFormProps = {
  next: string;
};

function getErrorMessage(t: TFunction, reason: EmailCodeFailureReason) {
  switch (reason) {
    case "invalid_code":
      return t("That code is wrong or has expired. Check the latest email or request a new code.");
    case "invalid_email":
      return t("Enter a valid email address, like name@example.com.");
    case "rate_limited":
      return t("Too many attempts. Wait a minute and try again.");
    case "unavailable":
      return t("We couldn't reach Kintrae. Check your connection and try again.");
  }
}

function getFailure(data: EmailCodeActionData | undefined, state: string) {
  return state === "idle" && data && !data.ok ? data.reason : null;
}

function trackFailure(reason: EmailCodeFailureReason) {
  void import("~/lib/analytics.client").then(({ track }) => track("login_code_failed", { reason }));
}

function trackCodeRequested() {
  void import("~/lib/analytics.client").then(({ track }) => track("login_email_requested"));
}

export function EmailCodeForm({ next }: EmailCodeFormProps) {
  const { t } = useTranslation();
  // Separate fetchers keep the sent-to address while a resend or a code check is in flight.
  const requestFetcher = useFetcher<EmailCodeActionData>();
  const resendFetcher = useFetcher<EmailCodeActionData>();
  const verifyFetcher = useFetcher<EmailCodeActionData>();
  const statusId = useId();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [localError, setLocalError] = useState<EmailCodeFailureReason | null>(null);
  const [cooldownEndsAt, setCooldownEndsAt] = useState(0);
  const [now, setNow] = useState(0);

  const requestResult = requestFetcher.data;
  const resendResult = resendFetcher.data;
  const verifyResult = verifyFetcher.data;
  const sentTo =
    requestResult?.ok && requestResult.intent === "request_code" ? requestResult.email : null;
  const isRedirecting = verifyResult?.ok === true;
  const isBusy =
    requestFetcher.state !== "idle" ||
    resendFetcher.state !== "idle" ||
    verifyFetcher.state !== "idle" ||
    isRedirecting;
  const error =
    localError ??
    getFailure(verifyResult, verifyFetcher.state) ??
    getFailure(resendResult, resendFetcher.state) ??
    getFailure(requestResult, requestFetcher.state);
  const cooldownSeconds = Math.min(
    RESEND_COOLDOWN_SECONDS,
    Math.max(0, Math.ceil((cooldownEndsAt - now) / 1000)),
  );

  useEffect(() => {
    if (requestFetcher.state !== "idle" || !requestResult) {
      return;
    }

    if (requestResult.ok) {
      codeInputRef.current?.focus();
      trackCodeRequested();
    } else {
      emailInputRef.current?.focus();
      trackFailure(requestResult.reason);
    }
  }, [requestFetcher.state, requestResult]);

  useEffect(() => {
    if (resendFetcher.state !== "idle" || !resendResult) {
      return;
    }

    codeInputRef.current?.focus();

    if (resendResult.ok) {
      trackCodeRequested();
    } else {
      trackFailure(resendResult.reason);
    }
  }, [resendFetcher.state, resendResult]);

  useEffect(() => {
    if (verifyFetcher.state !== "idle" || !verifyResult) {
      return;
    }

    if (!verifyResult.ok) {
      // Selecting the wrong code lets the next keystroke or paste replace it.
      codeInputRef.current?.focus();
      codeInputRef.current?.select();
      trackFailure(verifyResult.reason);

      return;
    }

    if (verifyResult.intent === "verify_code") {
      const { newUser, next: destination } = verifyResult;

      // A full page load lets the root loader pick up the new session cookies.
      void import("~/lib/analytics.client")
        .then(({ track }) => track("login_code_verified", { new_user: newUser }))
        .finally(() => window.location.assign(destination));
    }
  }, [verifyFetcher.state, verifyResult]);

  useEffect(() => {
    if (!cooldownEndsAt) {
      return;
    }

    const interval = window.setInterval(() => {
      const current = Date.now();

      setNow(current);

      if (current >= cooldownEndsAt) {
        window.clearInterval(interval);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [cooldownEndsAt]);

  function startCooldown() {
    const current = Date.now();

    setNow(current);
    setCooldownEndsAt(current + RESEND_COOLDOWN_SECONDS * 1000);
  }

  function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeEmail(email);

    if (!isValidEmail(normalized)) {
      setLocalError("invalid_email");
      emailInputRef.current?.focus();

      return;
    }

    setLocalError(null);
    setCode("");
    startCooldown();
    void requestFetcher.submit(
      { email: normalized, intent: "request_code", next },
      { method: "post" },
    );
  }

  function resendCode() {
    if (!sentTo) {
      return;
    }

    verifyFetcher.reset();
    setCode("");
    startCooldown();
    void resendFetcher.submit({ email: sentTo, intent: "request_code", next }, { method: "post" });
  }

  function verifyCode(value: string) {
    if (!sentTo || !isCompleteCode(value) || isBusy) {
      return;
    }

    resendFetcher.reset();
    void verifyFetcher.submit(
      { code: value, email: sentTo, intent: "verify_code", next },
      { method: "post" },
    );
  }

  function handleCodeChange(value: string) {
    setCode(value);
    verifyCode(value);
  }

  function handleCodeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    verifyCode(code);
  }

  function changeEmail() {
    requestFetcher.reset();
    resendFetcher.reset();
    verifyFetcher.reset();
    setCode("");
    setCooldownEndsAt(0);
    window.requestAnimationFrame(() => emailInputRef.current?.focus());
  }

  const statusRegion = (
    <p aria-live="polite" className={styles.status} data-replay="mask" id={statusId}>
      {error ? (
        <span className={styles.error}>{getErrorMessage(t, error)}</span>
      ) : sentTo ? (
        t(
          "We sent a 6-digit code to {{email}}. It can take a minute; check your spam folder too.",
          { email: sentTo },
        )
      ) : null}
    </p>
  );

  if (!sentTo) {
    return (
      <form className={styles.form} method="post" noValidate onSubmit={handleEmailSubmit}>
        <Field label={t("Email")}>
          <TextInput
            aria-describedby={error ? statusId : undefined}
            aria-invalid={error === "invalid_email"}
            autoComplete="email"
            disabled={isBusy}
            inputMode="email"
            name="email"
            onChange={(event) => {
              setEmail(event.currentTarget.value);
              setLocalError(null);
            }}
            ref={emailInputRef}
            required
            spellCheck={false}
            type="email"
            value={email}
          />
        </Field>
        {statusRegion}
        <Button
          fullWidth
          loading={requestFetcher.state !== "idle"}
          type="submit"
          variant="secondary"
        >
          {t("Continue with email")}
        </Button>
      </form>
    );
  }

  return (
    <form className={styles.form} method="post" noValidate onSubmit={handleCodeSubmit}>
      {statusRegion}
      <Field label={t("6-digit code")}>
        <EmailCodeInput
          aria-describedby={statusId}
          aria-invalid={error === "invalid_code"}
          disabled={isBusy}
          onChange={handleCodeChange}
          ref={codeInputRef}
          value={code}
        />
      </Field>
      <Button
        fullWidth
        loading={verifyFetcher.state !== "idle" || isRedirecting}
        type="submit"
        variant="primary"
      >
        {t("Sign in")}
      </Button>
      <div className={styles.actions}>
        <Button
          disabled={cooldownSeconds > 0 || isBusy}
          loading={resendFetcher.state !== "idle"}
          onClick={resendCode}
          size="sm"
          variant="quiet"
        >
          {cooldownSeconds > 0
            ? t("Resend code in {{seconds}}s", { seconds: cooldownSeconds })
            : t("Resend code")}
        </Button>
        <Button disabled={isBusy} onClick={changeEmail} size="sm" variant="quiet">
          {t("Use a different email")}
        </Button>
      </div>
    </form>
  );
}
