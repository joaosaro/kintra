import { redirect } from "react-router";

import { localizePath, resolveRequestLocale } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/logout";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", {
      headers: { Allow: "POST" },
      status: 405,
    });
  }

  const { headers, supabase } = createSupabaseServerClient(request);
  await supabase.auth.signOut();

  const locale = await resolveRequestLocale(request);
  return redirect(localizePath(locale, "/"), { headers });
}

export function loader() {
  throw new Response("Method not allowed", {
    headers: { Allow: "POST" },
    status: 405,
  });
}
