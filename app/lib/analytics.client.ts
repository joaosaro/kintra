import posthog from "posthog-js";

import type { EmailCodeFailureReason } from "~/lib/auth/email-code";

const projectToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

let initialized = false;

/**
 * Event names and their properties. Never add personal data such as email
 * addresses or names here.
 */
type AnalyticsEvents = {
  login_code_failed: { reason: EmailCodeFailureReason };
  login_code_verified: { new_user: boolean };
  login_email_requested: undefined;
  organization_shared: undefined;
  organization_submitted: undefined;
};

/**
 * Cookieless, production-only PostHog setup. Nothing is written to cookies or
 * local storage, visitors are never identified, and autocapture and session
 * replay are off. See docs/legal/browser-storage-register.md.
 */
export function initAnalytics() {
  if (initialized || !import.meta.env.PROD || !projectToken || !host) {
    return;
  }

  initialized = true;
  posthog.init(projectToken, {
    api_host: host,
    autocapture: false,
    capture_pageview: "history_change",
    disable_session_recording: true,
    disable_surveys: true,
    persistence: "memory",
    person_profiles: "identified_only",
  });
}

export function track<Event extends keyof AnalyticsEvents>(
  event: Event,
  ...[properties]: AnalyticsEvents[Event] extends undefined ? [] : [AnalyticsEvents[Event]]
) {
  if (initialized) {
    posthog.capture(event, properties);
  }
}
