import process from "node:process";

import { sentryOnBuildEnd } from "@sentry/react-router/vite";

import type { Config } from "@react-router/dev/config";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
  // With SENTRY_AUTH_TOKEN set (CI), uploads the hidden source maps to Sentry
  // and deletes them from the build. It needs the Sentry Vite plugin, which
  // vite.config.ts adds only when the token is set.
  ...(process.env.SENTRY_AUTH_TOKEN ? { buildEnd: sentryOnBuildEnd } : {}),
  future: {
    v8_middleware: true,
    v8_passThroughRequests: true,
    v8_splitRouteModules: true,
    v8_trailingSlashAwareDataRequests: true,
    v8_viteEnvironmentApi: true,
  },
} satisfies Config;
