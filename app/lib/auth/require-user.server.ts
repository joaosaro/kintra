import { redirect } from "react-router";
import { createSupabaseServerClient } from "~/lib/supabase.server";

export async function requireUser(request: Request, returnPath: string) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    const search = new URLSearchParams({ next: returnPath });
    throw redirect(`/login?${search.toString()}`, { headers });
  }

  return { headers, supabase, user };
}
