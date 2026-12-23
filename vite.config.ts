import process from "node:process";

import { reactRouter } from "@react-router/dev/vite";
import { sentryReactRouter } from "@sentry/react-router/vite";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig((config) => ({
  plugins: [
    vanillaExtractPlugin(),
    reactRouter(),
    // With SENTRY_AUTH_TOKEN set (CI), uploads hidden source maps so production
    // stack traces stay readable, deletes them from the output, and tags the
    // build with a release. Without it, no source maps are generated at all.
    ...(process.env.SENTRY_AUTH_TOKEN
      ? [
          sentryReactRouter(
            {
              org: "kintrae",
              project: "kintrae",
              authToken: process.env.SENTRY_AUTH_TOKEN,
              telemetry: false,
            },
            config,
          ),
        ]
      : []),
  ],
  define: {
    // The deploy workflow names the deployment (`production` or `preview`).
    "import.meta.env.VITE_PUBLIC_SENTRY_ENVIRONMENT": JSON.stringify(
      process.env.SENTRY_ENVIRONMENT ?? process.env.VERCEL_ENV ?? "",
    ),
  },
  resolve: {
    tsconfigPaths: true,
  },
}));
