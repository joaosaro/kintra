const staticConnectSources = ["https://tiles.openfreemap.org"];

function getPostHogSources() {
  const value = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

  if (!value) {
    return [];
  }

  try {
    const origin = new URL(value).origin;
    // PostHog Cloud serves its scripts from a sibling host, e.g. eu.i.* -> eu-assets.i.*
    const assetsOrigin = origin.replace(/^https:\/\/(eu|us)\.i\./, "https://$1-assets.i.");

    return [...new Set([origin, assetsOrigin])];
  } catch {
    return [];
  }
}

function getSupabaseConnectSources() {
  const value = import.meta.env.VITE_SUPABASE_URL;

  if (!value) {
    return [];
  }

  try {
    const url = new URL(value);
    const websocketProtocol = url.protocol === "https:" ? "wss:" : "ws:";

    return [url.origin, `${websocketProtocol}//${url.host}`];
  } catch {
    return [];
  }
}

export function buildContentSecurityPolicy() {
  const postHogSources = getPostHogSources();
  const connectSources = [
    "'self'",
    ...staticConnectSources,
    ...getSupabaseConnectSources(),
    ...postHogSources,
  ];
  const scriptSources = ["'self'", "'unsafe-inline'", ...postHogSources];

  return [
    "default-src 'self'",
    "base-uri 'self'",
    `connect-src ${connectSources.join(" ")}`,
    "font-src 'self' data:",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "img-src 'self' data: blob: https:",
    "object-src 'none'",
    `script-src ${scriptSources.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'self' blob:",
  ].join("; ");
}

export function applySecurityHeaders(headers: Headers) {
  headers.set("Content-Security-Policy", buildContentSecurityPolicy());
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Permissions-Policy", "camera=(), geolocation=(), microphone=(), payment=()");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");

  return headers;
}
