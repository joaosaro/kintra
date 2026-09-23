import { createHmac } from "node:crypto";

import { getServerEnv } from "~/lib/server-env.server";

import type { SupabaseClient } from "@supabase/supabase-js";

export type AnonymousFormKey = "data_rights" | "legal_notice";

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

export async function consumeAnonymousFormRateLimit({
  formKey,
  request,
  supabase,
}: {
  formKey: AnonymousFormKey;
  request: Request;
  supabase: SupabaseClient;
}) {
  const address = getRequestAddress(request);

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
