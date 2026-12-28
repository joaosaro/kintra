import { inject as injectVercelAnalytics } from "@vercel/analytics";
import posthog from "posthog-js";

import { readReplayChoice, subscribeReplayChoice } from "~/lib/replay-choice";
import { redactSearch, replayPrivacyOptions } from "~/lib/replay-privacy";

import type { EmailCodeFailureReason } from "~/lib/auth/email-code";

const projectToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

let initialized = false;

/**
 * Event names and their properties. Never add personal data such as email
 * addresses or names here.
 */
type AnalyticsEvents = {
  join_prompt_dismissed: undefined;
  join_prompt_shown: undefined;
  login_code_failed: { reason: EmailCodeFailureReason };
  login_code_verified: { new_user: boolean };
  login_email_requested: undefined;
  organization_shared: undefined;
  organization_submitted: undefined;
  sign_in_prompt_clicked: { source: "connections" | "join_prompt" };
};

/**
 * Cookieless, production-only analytics. Vercel Web Analytics records page
 * views as a redundant baseline; PostHog adds the outcome events. Nothing is
 * written to cookies or local storage by either, visitors are never identified,
 * and autocapture is off. Session replay runs only while the visitor allows it.
 * See docs/legal/browser-storage-register.md.
 */
export function initAnalytics() {
  if (!import.meta.env.PROD) {
    return;
  }

  injectVercelAnalytics({
    beforeSend: (event) => ({ ...event, url: redactSearch(event.url) }),
    framework: "react-router",
  });

  if (initialized || !projectToken || !host) {
    return;
  }

  initialized = true;
  posthog.init(projectToken, {
    api_host: host,
    autocapture: false,
    // Page titles can hold a member's name or an unpublished title.
    before_send: (event) => {
      if (event) {
        delete event.properties.title;
      }

      return event;
    },
    capture_pageview: "history_change",
    // Searches can hold a name or email, and `next` can carry a search along.
    custom_personal_data_properties: ["q", "next"],
    // Off until the visitor allows it; see syncReplay.
    disable_session_recording: true,
    disable_surveys: true,
    enable_recording_console_log: false,
    mask_personal_data_properties: true,
    persistence: "memory",
    person_profiles: "identified_only",
    session_recording: replayPrivacyOptions,
  });
  syncReplay();
  subscribeReplayChoice(syncReplay);
}

/** Starts or stops session replay to match the visitor's current choice. */
function syncReplay() {
  if (readReplayChoice() === "allowed") {
    posthog.startSessionRecording();
  } else {
    posthog.stopSessionRecording();
  }
}

export function track<Event extends keyof AnalyticsEvents>(
  event: Event,
  ...[properties]: AnalyticsEvents[Event] extends undefined ? [] : [AnalyticsEvents[Event]]
) {
  if (initialized) {
    posthog.capture(event, properties);
  }
}
