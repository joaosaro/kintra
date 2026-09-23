const staticConnectSources = [
  "https://nominatim.openstreetmap.org",
  "https://photon.komoot.io",
  "https://tiles.openfreemap.org",
];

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
  const connectSources = ["'self'", ...staticConnectSources, ...getSupabaseConnectSources()];

  return [
    "default-src 'self'",
    "base-uri 'self'",
    `connect-src ${connectSources.join(" ")}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "img-src 'self' data: blob: https:",
    "object-src 'none'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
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
