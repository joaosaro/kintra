import type { BrowserOptions } from "@sentry/react-router";

/**
 * Settings shared by the browser and server Sentry SDKs. Error monitoring is
 * limited to what is needed to debug a failure: no user identity, IP address,
 * cookies, request bodies, query strings, or local variables are sent, and
 * Session Replay is not enabled. See docs/legal/vendor-transfer-register.md.
 */

/** Public project key; empty when error monitoring is not configured. */
export const sentryDsn = import.meta.env.VITE_PUBLIC_SENTRY_DSN;

/** Deployment name, e.g. `production`, `preview`, or `development`. */
export const sentryEnvironment =
  import.meta.env.VITE_PUBLIC_SENTRY_ENVIRONMENT || import.meta.env.MODE;

/** Sample every trace locally; keep production volume low. */
export const sentryTracesSampleRate = import.meta.env.PROD ? 0.1 : 1.0;

/** Header names that can identify a visitor without being credentials. */
const identifyingTerms = ["forwarded", "-ip", "remote-", "via", "-user", "cookie", "referer"];

export const sentryDataCollection = {
  cookies: false,
  databaseQueryData: false,
  httpBodies: [],
  httpHeaders: { deny: identifyingTerms },
  stackFrameVariables: false,
  urlQueryParams: false,
  userInfo: false,
} satisfies BrowserOptions["dataCollection"];
