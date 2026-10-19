// EMAIL_DELIVERY=disabled turns every outbound email into a logged no-op. E2E runs set it so
// test flows (claims, sign-ups, support forms) never reach the real inboxes behind Resend.
export function isEmailDeliveryDisabled(value: string | undefined) {
  return value?.trim().toLowerCase() === "disabled";
}
