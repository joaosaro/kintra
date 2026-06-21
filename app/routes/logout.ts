import { redirect } from "react-router";

import { localizePath } from "~/lib/i18n";
import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

import type { Route } from "./+types/logout";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", {
      headers: { Allow: "POST" },
      status: 405,
    });
  }

  const { headers, supabase } = createSupabaseServerClient(request);
  const locale = await resolveSupabaseRequestLocale(request, supabase);
  await supabase.auth.signOut();

  return redirect(localizePath(locale, "/"), { headers });
}

export function loader() {
  throw new Response("Method not allowed", {
    headers: { Allow: "POST" },
    status: 405,
  });
}
