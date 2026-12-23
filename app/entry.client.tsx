import * as Sentry from "@sentry/react-router";
import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

import {
  sentryDataCollection,
  sentryDsn,
  sentryEnvironment,
  sentryTracesSampleRate,
} from "~/lib/monitoring/sentry-options";

// Error monitoring and tracing only: no Session Replay or feedback widget. The
// SDK writes nothing to cookies or browser storage in this configuration.
if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    environment: sentryEnvironment,
    dataCollection: sentryDataCollection,
    tracesSampleRate: sentryTracesSampleRate,
    integrations: [Sentry.reactRouterTracingIntegration()],
  });
}

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter onError={Sentry.sentryOnError} />
    </StrictMode>,
  );
});
