import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";

import { resolveRequestLocale } from "~/lib/i18n";
import { getServerEnv } from "~/lib/server-env.server";

import type { WebSocketLikeConstructor } from "@supabase/supabase-js";

function getSupabaseEnvironment() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY.");
  }

  return { publishableKey, url };
}

export function applyAuthSensitiveHeaders(headers: Headers) {
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  const vary = headers.get("Vary");

  if (!vary) {
    headers.set("Vary", "Cookie");

    return;
  }

  if (!vary.split(",").some((value) => value.trim().toLowerCase() === "cookie")) {
    headers.set("Vary", `${vary}, Cookie`);
  }
}

export function createSupabaseServerClient(request: Request) {
  const { publishableKey, url } = getSupabaseEnvironment();
  const headers = new Headers();
  applyAuthSensitiveHeaders(headers);

  const supabase = createServerClient(url, publishableKey, {
    realtime: {
      transport: WebSocket as WebSocketLikeConstructor,
    },
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get("Cookie") ?? "").map(({ name, value }) => ({
          name,
          value: value ?? "",
        }));
      },
      setAll(cookiesToSet, responseHeaders) {
        for (const [name, value] of Object.entries(responseHeaders)) {
          headers.set(name, value);
        }

        for (const { name, value, options } of cookiesToSet) {
          headers.append("Set-Cookie", serializeCookieHeader(name, value, options));
        }
      },
    },
  });

  return { headers, supabase };
}

/**
 * Anonymous client for CDN-cacheable public data routes. It never reads or
 * writes cookies, so responses carry no session state. Create one per request.
 */
export function createSupabasePublicClient() {
  const { publishableKey, url } = getSupabaseEnvironment();

  return createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    realtime: {
      transport: WebSocket as WebSocketLikeConstructor,
    },
  });
}

export function createSupabaseAdminClient() {
  const { url } = getSupabaseEnvironment();
  const serviceRoleKey =
    getServerEnv("SUPABASE_SERVICE_ROLE_KEY") ?? getServerEnv("SUPABASE_SECRET_KEY");

  if (!serviceRoleKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY.");
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    realtime: {
      transport: WebSocket as WebSocketLikeConstructor,
    },
  });
}

export async function resolveSupabaseRequestLocale(
  request: Request,
  supabase: ReturnType<typeof createSupabaseServerClient>["supabase"],
) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return resolveRequestLocale(request);
  }

  const { data: profileRecord } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .maybeSingle();

  return resolveRequestLocale(request, {
    preferProfileLocale: true,
    profileLocale: profileRecord?.locale,
  });
}
