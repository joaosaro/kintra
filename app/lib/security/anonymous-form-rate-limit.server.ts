import { createHmac } from "node:crypto";

import { getServerEnv } from "~/lib/server-env.server";

import type { SupabaseClient } from "@supabase/supabase-js";

export type AnonymousFormKey =
  | "data_rights"
  | "error_report"
  | "error_report_global"
  | "legal_notice"
  | "support"
  | "support_global"
  | "team_contact"
  | "team_contact_global";

function getRequestAddress(request: Request) {
  const connectingAddress = request.headers.get("CF-Connecting-IP")?.trim();

  if (connectingAddress) {
    return connectingAddress;
  }

  const realAddress = request.headers.get("X-Real-IP")?.trim();

  if (realAddress) {
    return realAddress;
  }

  return request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() || null;
}

/**
 * Counts one attempt for `formKey` and reports whether it is still allowed.
 * The sender is identified by the request's network address unless `subject`
 * is given (a user id, or a shared value such as "global" for volume caps).
 * Only an HMAC of the identifier is stored.
 */
export async function consumeAnonymousFormRateLimit({
  formKey,
  request,
  subject,
  supabase,
}: {
  formKey: AnonymousFormKey;
  request: Request;
  subject?: string;
  supabase: SupabaseClient;
}) {
  const address = subject ?? getRequestAddress(request);

  if (!address) {
    return true;
  }

  const secret = getServerEnv("ANONYMOUS_FORM_RATE_LIMIT_SECRET");

  if (!secret) {
    throw new Error("Missing ANONYMOUS_FORM_RATE_LIMIT_SECRET.");
  }

  const requestFingerprint = createHmac("sha256", secret).update(address).digest("hex");
  const { data, error } = await supabase.rpc("consume_anonymous_form_rate_limit", {
    request_fingerprint: requestFingerprint,
    requested_form_key: formKey,
  });

  if (error) {
    throw new Error("Unable to apply the anonymous form rate limit.");
  }

  return data === true;
}
