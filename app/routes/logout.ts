import { redirect } from "react-router";

import type { Route } from "./+types/logout";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", {
      headers: { Allow: "POST" },
      status: 405,
    });
  }

  const { headers, supabase } = createSupabaseServerClient(request);
  await supabase.auth.signOut();

  return redirect("/", { headers });
}

export function loader() {
  throw new Response("Method not allowed", {
    headers: { Allow: "POST" },
    status: 405,
  });
}
