import posthog from "posthog-js";

const projectToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

let initialized = false;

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

export function track(event: "organization_shared" | "organization_submitted") {
  if (initialized) {
    posthog.capture(event);
  }
}
