import { redirect } from "react-router";

import { createSupabaseServerClient, resolveSupabaseRequestLocale } from "~/lib/supabase.server";

export async function loader({ request }: { request: Request }) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const locale = await resolveSupabaseRequestLocale(request, supabase);

  return redirect(`/${locale}`, { headers });
}
