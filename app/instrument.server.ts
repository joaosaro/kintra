import * as Sentry from "@sentry/react-router";

import {
  sentryDataCollection,
  sentryDsn,
  sentryEnvironment,
  sentryTracesSampleRate,
} from "~/lib/monitoring/sentry-options";

// Imported first by entry.server.tsx. Vercel offers no way to preload it with
// `NODE_OPTIONS=--import`, so some low-level auto-instrumentation (outgoing
// HTTP, database spans) is incomplete; loaders, actions, and errors are covered.
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: sentryEnvironment,
    dataCollection: sentryDataCollection,
    tracesSampleRate: sentryTracesSampleRate,
    // Server console warnings and errors become Sentry logs. Keep personal data
    // and geocoding input out of console calls.
    integrations: [Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] })],
  });
}
